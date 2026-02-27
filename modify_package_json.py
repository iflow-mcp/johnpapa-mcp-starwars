#!/usr/bin/env python3
import json

# 读取package.json
with open('package.json', 'r') as f:
    data = json.load(f)

# 修改name和bin
data['name'] = '@iflow-mcp/johnpapa-mcp-starwars'
data['bin'] = {
    'iflow-mcp-johnpapa-mcp-starwars': './dist/index.js'
}

# 删除private属性（如果存在）
if 'private' in data:
    del data['private']

# 保存修改后的package.json
with open('package.json', 'w') as f:
    json.dump(data, f, indent=2)

print("package.json修改成功")
print(f"新包名: {data['name']}")
print(f"新bin: {data['bin']}")