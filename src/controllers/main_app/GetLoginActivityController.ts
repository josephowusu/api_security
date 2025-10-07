import Express from 'express'
import MySQL from 'mysql'
import { dbQuery } from '../../modules/Functions'

const GetLoginActivityController = async (database:MySQL.Connection|null, request:Express.Request, response:Express.Response) => {
    try {
        const sql = `SELECT sessions.*, admin_users.username,
        admin_users.employee_id,
        employees.first_name,
        employees.last_name,
        employees.other_names,
        employees.date_of_birth,
        employees.email,
        employees.unique_emp_id,
        employees.phone
        FROM sessions
        LEFT JOIN admin_users ON admin_users.id = sessions.userID
        LEFT JOIN employees ON employees.id = admin_users.employee_id`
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

export default GetLoginActivityController