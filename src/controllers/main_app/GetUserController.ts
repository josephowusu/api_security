import Express from 'express'
import MySQL from 'mysql'
import { dbQuery } from '../../modules/Functions'

const GetUserController = async (database:MySQL.Connection|null, request:Express.Request, response:Express.Response) => {
    try {
        const sql = `SELECT employees.*, admin_users.*
            FROM admin_users
            LEFT JOIN employees ON admin_users.employee_id = employees.id`
        const results: any = await dbQuery(sql, [], database)

        response.status(200).json({
            status: "success",
            data: results || []
        })

    } catch (error:any) {
        console.log(error)
        response.status(500).json({
			status: "error",
			message: error.message || 'Login failed'
		})
    }
}

export default GetUserController