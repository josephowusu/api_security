import path from 'path'
import dotenv from 'dotenv'
dotenv.config({ path: path.join(__dirname, `.env`) })
import Express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import MySQL from 'mysql'
import DatabaseConnection from './models/DatabaseConnection'
import HttpRouter from './routers/HttpRouter'
import Logger from './modules/Logger'
import os from "os";

function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name] || []) {
            if (iface.family === "IPv4" && !iface.internal) {
                return iface.address;
            }
        }
    }
    return "localhost";
}

class ServerAPI {
    private systemApp: Express.Application
    private appPortNumber: number
    private serverURL: string
    private database: MySQL.Connection|null

    constructor() {
        this.systemApp = Express()
        this.database = DatabaseConnection.__init__()
        this.appPortNumber = process.env.SERVER_PORT ? Number(process.env.SERVER_PORT) : 2025
        this.serverURL = process.env.SERVER_URL ? process.env.SERVER_URL : 'http://localhost'
        this.__init__()
    }

    private __init__() {
        this._useModules()
        HttpRouter(this.systemApp, this.database)
        this._startServer()
    }

    private _startServer() {
        const httpServer = createServer(this.systemApp)
        const host = getLocalIP();
        httpServer.listen(this.appPortNumber, () => {
            // console.log(`Server is running on ${this.serverURL.includes('localhost') ? this.serverURL+':'+this.appPortNumber : this.serverURL}`)
            console.log(`Server is running on http://${host}:${this.appPortNumber}`)
            Logger.log('info', `Main.ts`, `Server is running on ${this.serverURL.includes('localhost') ? this.serverURL+':'+this.appPortNumber : this.serverURL}`)
        })
    }

    private _useModules() {
        this.systemApp.use(Express.urlencoded({ extended: false }))
        this.systemApp.use(Express.json())
        this.systemApp.use(cors({
            origin: '*',
            methods: ['GET', 'POST', 'DELETE', 'PUT']
        }))
        this.systemApp.use('/uploads', Express.static('uploads'))
        this.systemApp.use((err: any, req: Express.Request, res: Express.Response, next: Express.NextFunction) => {
            Logger.log('error', 'ServerAPI.ts', err.message)
            res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' })
        })
    }
}

new ServerAPI()
