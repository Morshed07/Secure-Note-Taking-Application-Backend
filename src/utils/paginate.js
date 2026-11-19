/**
 * Helper to paginate Mongoose queries consistently across all endpoints.
 * @param {mongoose.Model} model - Mongoose model to query
 * @param {Object} filter - Query filter
 * @param {Object} options - Pagination & projection options
 * @returns {Promise<Object>} Object containing paginated items and pagination metadata
 */
const paginate = async (model, filter = {}, options = {}) => {
  const page = Math.max(1, parseInt(options.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(options.limit, 10) || 10));
  const skip = (page - 1) * limit;
  const sort = options.sort || { createdAt: -1 };
  const select = options.select || '';
  const populate = options.populate || null;

  let query = model.find(filter).sort(sort).skip(skip).limit(limit).select(select);

  if (populate) {
    query = query.populate(populate);
  }

  const [data, totalCount] = await Promise.all([
    query.exec(),
    model.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalCount / limit) || 1;

  return {
    data,
    pagination: {
      totalCount,
      currentPage: page,
      totalPages,
      limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

module.exports = paginate;
