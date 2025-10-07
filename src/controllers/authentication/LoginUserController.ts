import Express from 'express'
import MySQL from 'mysql'
import { dbQuery } from '../../modules/Functions'

const LoginUserController = async (database:MySQL.Connection|null, request:Express.Request, response:Express.Response) => {
    const { access_code } = request.body

    console.log({access_code})

    if (!access_code || access_code.length !== 4) {
		response.status(200).json({
			status: "error",
			message: 'Invalid access code, please check and re-enter'
		})
		return
	}

    try {
        const sql = `SELECT employees.*, users.*
        FROM users
        LEFT JOIN employees ON employees.id = users.employeeID
        WHERE users.access_code = ? LIMIT 1`
        const results: any = await dbQuery(sql, [access_code], database)
        if (!results || results.length === 0) {
            console.log({
                status: "error",
                message: "Invalid employee"
            })
            response.status(401).json({
                status: "error",
                message: "Invalid employee"
            })
            return
        }

        const user = results[0]

        response.status(200).json({
            status: "success",
            message: "Login successful",
            data: { user: user }
        })

    } catch (error:any) {
        console.log(error)
        response.status(500).json({
			status: "error",
			message: error.message || 'Login failed'
		})
    }
}

export default LoginUserController