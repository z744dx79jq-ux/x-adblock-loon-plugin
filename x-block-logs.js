// 拦截 /1.1/promoted_content/* 广告上报日志
$done({ response: { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: '{}' } });
