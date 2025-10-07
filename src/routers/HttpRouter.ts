import Express from 'express'
import MySQL from 'mysql'
import LoginUserController from '../controllers/authentication/LoginUserController'
import LoginAdminUserController from '../controllers/authentication/LoginAdminUserController'
import GetLoginActivityController from '../controllers/main_app/GetLoginActivityController'
import AddNewEmployeeController from '../controllers/main_app/AddNewEmployeeController'
import GetUserController from '../controllers/main_app/GetUserController'
import GetEmployeeController from '../controllers/main_app/GetEmployeeController'
import AddNewAdminUserController from '../controllers/main_app/AddNewUserController'

const HttpRouter = (server:Express.Application, database:MySQL.Connection|null) => {
    
    server.get('/', (request:Express.Request, response:Express.Response) => {
        response.status(200).json({
            type: 'success',
            message: 'Ok'
        })
    })

    server.post('/login-admin-user', (request:Express.Request, response:Express.Response) => {
        LoginAdminUserController(database, request, response)
    })

    server.post('/login-user', (request:Express.Request, response:Express.Response) => {
        LoginUserController(database, request, response)
    })

    server.get('/get-session-data', (request:Express.Request, response:Express.Response) => {
        GetLoginActivityController(database, request, response)
    })

    server.post('/add-new-employee', (request:Express.Request, response:Express.Response) => {
        AddNewEmployeeController(database, request, response)
    })

    server.post('/add-new-user', (request:Express.Request, response:Express.Response) => {
        AddNewAdminUserController(database, request, response)
    })

    server.get('/get-user-data', (request:Express.Request, response:Express.Response) => {
        GetUserController(database, request, response)
    })

    server.get('/get-employee-data', (request:Express.Request, response:Express.Response) => {
        GetEmployeeController(database, request, response)
    })
}

export default HttpRouter