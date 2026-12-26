// Small server between the web page and MongoDB. Secrets come from environment variables only.
const { MongoClient } = require('mongodb');
const crypto = require('crypto');

let clientPromise;
function collection() {
  if (!clientPromise) {
    clientPromise = new MongoClient(process.env.MONGODB_URI).connect()
      .catch((e) => { clientPromise = undefined; throw e; });
  }
  return clientPromise.then((c) => c.db('sqe_tracker').collection('progress'));
}
const hash = (s) => crypto.createHash('sha256').update(s).digest();

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const key = process.env.SYNC_KEY;
  if (!key || !process.env.MONGODB_URI) return res.status(500).json({ error: 'Server is missing MONGODB_URI or SYNC_KEY' });
  const given = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!crypto.timingSafeEqual(hash(given), hash(key))) return res.status(401).json({ error: 'Wrong sync key' });

  try {
    const col = await collection();
    if (req.method === 'GET') {
      const doc = await col.findOne({ _id: 'me' });
      return res.status(200).json(doc ? doc.data : {});
    }
    if (req.method === 'PUT') {
      const data = req.body;
      if (!data || typeof data !== 'object' || !data.done) return res.status(400).json({ error: 'Bad data' });
      await col.updateOne({ _id: 'me' }, { $set: { data, updatedAt: new Date() } }, { upsert: true });
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Database error' });
  }
};
