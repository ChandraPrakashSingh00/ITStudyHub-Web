import BlogPost from '../models/BlogPost.js';
import ApiError from '../utils/ApiError.js';
import { pick, searchRegex, isObjectId, getPagination, paginated } from '../utils/helpers.js';
import { isStaff } from '../utils/roles.js';

const FIELDS = ['title', 'excerpt', 'body', 'tags', 'published'];
const AUTHOR = { path: 'author', select: 'name role' };

function cleanTags(data) {
  if (data.tags !== undefined) {
    const list = Array.isArray(data.tags) ? data.tags : String(data.tags).split(',');
    data.tags = [...new Set(list.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 5);
  }
  if (data.excerpt === '') data.excerpt = undefined; // worked out from the body again
  return data;
}

// GET /api/blog?tag=&search=&page=&limit=&all=true   (public; all=true shows drafts too, staff only)
// Items come without the body
export async function listPosts(req, res) {
  const { tag, search } = req.query;
  const filter = {};
  if (!(req.query.all === 'true' && isStaff(req.user))) filter.published = true;
  if (tag) filter.tags = String(tag).toLowerCase();
  if (search) filter.$or = [{ title: searchRegex(search) }, { excerpt: searchRegex(search) }];

  const pg = getPagination(req.query, 9);
  const [items, total] = await Promise.all([
    BlogPost.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(pg.skip)
      .limit(pg.limit)
      .select('-body')
      .populate(AUTHOR),
    BlogPost.countDocuments(filter),
  ]);
  res.json(paginated(items, total, pg));
}

// GET /api/blog/:slug   (id also works, for the editor)  -> { ...post, related: [3 newer/other posts] }
export async function getPost(req, res) {
  const { slug } = req.params;
  const post = await BlogPost.findOne(isObjectId(slug) ? { _id: slug } : { slug: String(slug).toLowerCase() }).populate(AUTHOR);
  if (!post || (!post.published && !isStaff(req.user))) throw new ApiError(404, 'Post not found');

  if (post.published) await BlogPost.updateOne({ _id: post._id }, { $inc: { views: 1 } });
  const related = await BlogPost.find({ _id: { $ne: post._id }, published: true })
    .sort({ publishedAt: -1 })
    .limit(3)
    .select('title slug excerpt tags publishedAt readingMinutes');
  res.json({ ...post.toJSON(), related });
}

// POST /api/blog   (staff)
export async function createPost(req, res) {
  const post = await BlogPost.create({ ...cleanTags(pick(req.body, FIELDS)), author: req.user._id });
  await post.populate(AUTHOR);
  res.status(201).json(post);
}

// PATCH /api/blog/:id   (staff)
export async function updatePost(req, res) {
  const post = await BlogPost.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  Object.assign(post, cleanTags(pick(req.body, FIELDS)));
  await post.save();
  await post.populate(AUTHOR);
  res.json(post);
}

// DELETE /api/blog/:id   (staff)
export async function deletePost(req, res) {
  const post = await BlogPost.findByIdAndDelete(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  res.json({ message: 'Post deleted' });
}
