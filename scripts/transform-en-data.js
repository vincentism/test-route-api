const fs = require('fs');

// 直接读取并解析 JSON
const data = JSON.parse(fs.readFileSync('d:\\codes\\novel-seo\\data\\en-data.json', 'utf8'));

// 转换为 {sid: enTitle} 格式
const result = {};
data.forEach(item => {
    result[item.sid] = item.enTitle;
});

// 写入新文件
fs.writeFileSync(
    'd:\\codes\\novel-seo\\data\\en-data-transformed.json',
    JSON.stringify(result, null, 2),
    'utf8'
);


const keys = Object.keys(result).slice(0, 3);
keys.forEach(key => {
    console.log(`  "${key}": "${result[key]}"`);
});
