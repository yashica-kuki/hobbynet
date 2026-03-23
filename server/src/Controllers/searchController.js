import elasticClient from "../utils/elasticClient.js";

/**
 * handleSearch
 * GET /api/search?query=some-text
 */
export const handleSearch = async (req, res) => {
  try {
    const { query } = req.query;

    // 1. Validation: If no query is provided, return an empty array or error
    if (!query || query.trim() === "") {
      return res.status(400).json({ 
        message: "Search query is required", 
        results: [] 
      });
    }

    // 2. Perform the Search in Elasticsearch
    const result = await elasticClient.search({
      index: 'hobby_posts', // Must match the index name in your postController
      body: {
        query: {
          multi_match: {
            query: query,
            // 'title^3' makes matches in the title 3x more relevant than the content
            fields: ['title^3', 'content', 'username'], 
            fuzziness: 'AUTO', // Automatically handles typos (e.g., "fast" matches "fats")
          },
        },
      },
    });

    console.groupCollapsed("Elastic Raw Result:", JSON.stringify(result, null, 2));

    // 3. Format the Response
    // Elasticsearch returns a lot of metadata; we only want the actual post data
    const hits = result.hits.hits.map((hit) => ({
      id: hit._id,             // The ID we synced from Prisma
      score: hit._score,       // How well it matched the search
      ...hit._source,          // The actual post data (title, content, etc.)
    }));

    // 4. Send the results back to the frontend
    return res.status(200).json({
      total: result.hits.total.value,
      results: hits,
    });

  } catch (error) {
    console.error("❌ Elasticsearch Search Error:", error);
    
    // If the index doesn't exist yet (no posts created), Elastic might throw a 404
    if (error.meta?.statusCode === 404) {
      return res.status(200).json({ total: 0, results: [], note: "Index not created yet." });
    }

    return res.status(500).json({ 
      error: "Search service temporarily unavailable", 
      details: error.message 
    });
  }
};