import MySql from 'mysql'
import Express from 'express'
import UserAgent from 'express-useragent'
import md5 from 'md5'
import path from 'path'
import crypto from 'crypto'
import dotenv from 'dotenv'
import bcrypt from 'bcrypt'
import { iMySQLResponseObject } from '../interfaces/index.interface'
dotenv.config({ path: path.join(__dirname, `../env`)})

export const generateID = () => {
    return Number(shuffle(Date.now()))
}

export const shuffle = (value:string|number) => {
    let a = value.toString().split(""), n = a.length
    for (var i = n - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1))
        var tmp = a[i]
        a[i] = a[j]
        a[j] = tmp
    }
    return a.join("")
}

export const dbQuery = async (sql:string, columns:any[], database:MySql.Connection|null|undefined):Promise<any[]|iMySQLResponseObject|null> => {
    return new Promise((resolve, reject) => {
        let formattedSql = MySql.format(sql, columns)
        if (database) {
            database.query(formattedSql, (error, result) => {
                if (error) {
                    reject(error)
                } else {
                    resolve(result)
                }
            })
        } else {
            resolve(null)
        }
    })
}

export const fullDateTime = (value?:string) => {
    let date
    if (value) {
        date = new Date(value)
    } else {
        date = new Date()
    }

    let dd:any = date.getUTCDate()
    dd = dd < 10 ? '0'+dd : dd

    let mm:any = date.getUTCMonth()+1
    mm = mm < 10 ? '0'+mm : mm

    let yyyy = date.getUTCFullYear()

    return yyyy+'-'+mm+'-'+dd+' '+date.getUTCHours()+':'+date.getUTCMinutes()+':'+date.getUTCSeconds()
}

export const generateStringID = (name:string) => {
    let idString = name ? name.split(' ').join('_').substring(0, 2) : ''
    let idNumber = generateID().toString().substring(0, 6)
    return idString+idNumber
}

export const encrypt = (string:string) => {
    let key:any = process.env.SERVER_DECRYPT_KEY
    const iv = crypto.randomBytes(16)
    const cipher = crypto.createCipheriv('aes-256-cbc', md5(key), iv)
    let encrypted = cipher.update(string)
    encrypted = Buffer.concat([encrypted, cipher.final()])
    return `${iv.toString('hex')}***${encrypted.toString('hex')}`
}

export const decrypt = (encryptedString:string) => {
    let key:any = process.env.SERVER_DECRYPT_KEY
    let encryptedArray = encryptedString.split('***')
    const iv = Buffer.from(encryptedArray[0], 'hex')
    const encryptedText = Buffer.from(encryptedArray[1], 'hex')
    const decipher = crypto.createDecipheriv('aes-256-cbc', md5(key), iv)
    let decrypted = decipher.update(encryptedText)
    decrypted = Buffer.concat([decrypted, decipher.final()])
    return decrypted.toString()
}

export function convertUTCToUserTime(utcTime:string, userTimeZone:string) {
    const options = {
        timeZone: userTimeZone
    }
    return new Date(utcTime).toLocaleString('en-US', options)
}

const PEPPER = process.env.SERVER_DECRYPT_KEY || ''
const SALT_ROUNDS = 10

export async function hashPassword(password: string): Promise<string> {
    const combined = password + PEPPER
    const hash = await bcrypt.hash(combined, SALT_ROUNDS)
    return hash
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    const combined = password + PEPPER
    return await bcrypt.compare(combined, hash)
}

// export const jwt_expire_time = '1h'