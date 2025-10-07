import Express from 'express'
import MySQL from 'mysql'
import { dbQuery, verifyPassword } from '../../modules/Functions'
import crypto from 'crypto'

const LoginAdminUserController = async (database:MySQL.Connection|null, request:Express.Request, response:Express.Response) => {
    const { username, password } = request.body

    if (!username || !password) {
		response.status(200).json({
			status: "error",
			message: 'Some fields are required'
		})
		return
	}

    try {
        const sql = `SELECT * FROM admin_users WHERE username = ? LIMIT 1`
        const results: any = await dbQuery(sql, [username], database)

        if (!results || results.length === 0) {
            response.status(401).json({
                status: "error",
                message: "Invalid username or password"
            })
            return
        }

        const user = results[0]
        
        const isMatch = await verifyPassword(password, user.password_hash)
        if (!isMatch) {
            response.status(401).json({
                status: "error",
                message: "Invalid username or password"
            })
            return
        }

        let employee: any = null
        if (user.employee_id) {
            const empSql = `SELECT * FROM employees WHERE id = ? LIMIT 1`
            const empResults: any = await dbQuery(empSql, [user.employee_id], database)
            if (empResults && empResults.length > 0) {
                employee = empResults[0]
            }
        }

        const token = crypto.randomBytes(32).toString('hex')
        const loginDate = new Date()

        const insertSql = `INSERT INTO sessions (userID, token, login_date, logout_date, logout_type)
            VALUES (?, ?, ?, NULL, NULL)
        `
        await dbQuery(insertSql, [user.id, token, loginDate], database)

        response.status(200).json({
            status: "success",
            message: "Login successful",
            data: { user: {...user, employee}, token}
        })

    } catch (error:any) {
        console.log(error)
        response.status(500).json({
			status: "error",
			message: error.message || 'Login failed'
		})
    }
}

export default LoginAdminUserController