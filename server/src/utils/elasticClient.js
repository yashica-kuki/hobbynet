import { Client } from '@elastic/elasticsearch';

const client = new Client({
  node: 'http://127.0.0.1:9200',
});

export const initElastic = async () => {
  try {
    const exists = await client.indices.exists({ index: 'hobby_posts' });
    if (!exists) {
      await client.indices.create({
        index: 'hobby_posts',
        body: {
          mappings: {
            properties: {
              title: { type: 'text' },
              content: { type: 'text' },
              username: { type: 'keyword' },
              createdAt: { type: 'date' }
            }
          }
        }
      });
      console.log("🎯 Elasticsearch Index 'hobby_posts' is ready.");
    }
  } catch (error) {
    console.error("❌ Setup Error:", error.message);
  }
};

export default client;