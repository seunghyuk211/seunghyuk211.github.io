const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  // GET — 메시지 불러오기
  if (event.httpMethod === 'GET') {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/guestbook?order=created_at.desc&limit=50`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    const data = await res.json();
    return { statusCode: 200, headers, body: JSON.stringify(data) };
  }

  // POST — 메시지 저장
  if (event.httpMethod === 'POST') {
    const { name, message } = JSON.parse(event.body);
    if (!name || !message) return { statusCode: 400, headers, body: JSON.stringify({ error: '이름과 메시지를 입력해주세요.' }) };
    if (name.length > 20) return { statusCode: 400, headers, body: JSON.stringify({ error: '이름은 20자 이하' }) };
    if (message.length > 200) return { statusCode: 400, headers, body: JSON.stringify({ error: '메시지는 200자 이하' }) };

    const res = await fetch(`${SUPABASE_URL}/rest/v1/guestbook`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ name, message })
    });
    if (res.ok) return { statusCode: 201, headers, body: JSON.stringify({ ok: true }) };
    return { statusCode: 500, headers, body: JSON.stringify({ error: '저장 실패' }) };
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
};
