process.chdir(import.meta.dirname)
import {randomBytes,pbkdf2Sync,createCipheriv} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
if(!existsSync('password.txt')) writeFileSync('password.txt',randomBytes(15).toString('base64url'))
const salt=randomBytes(16), iv=randomBytes(12)
const key=pbkdf2Sync(readFileSync('password.txt','utf8').trim(),salt,600000,32,'sha256')
const cipher=createCipheriv('aes-256-gcm',key,iv)
const code=['data','recognize','app'].map(name=>readFileSync('src/'+name+'.js','utf8')).join('\n')
const payload=Buffer.concat([salt,iv,cipher.update(code),cipher.final(),cipher.getAuthTag()])
writeFileSync('docs/app.bin',payload)

const worker=readFileSync('docs/sw.js','utf8')
writeFileSync('docs/sw.js',worker.replace(/mjw-v[0-9a-f]+/,'mjw-v'+salt.toString('hex')))
