import Express from 'express'
import MySQL from 'mysql'
import { dbQuery, hashPassword } from '../../modules/Functions'

const AddNewAdminUserController = async (database: MySQL.Connection|null, request: Express.Request, response: Express.Response) => {
    const { username, password, confirmPassword, employeeID } = request.body

    if (!username || !password || !confirmPassword || !employeeID) {
        response.status(200).json({
            status: "error",
            message: 'All fields are required'
        })
        return
    }

    if (password !== confirmPassword) {
        response.status(200).json({
            status: "error",
            message: 'Passwords do not match'
        })
        return
    }

    try {
        const checkSql = `SELECT * FROM admin_users WHERE username = ? or employee_id = ? LIMIT 1`
        const existing: any = await dbQuery(checkSql, [username, employeeID], database)
        if (existing && existing.length > 0) {
            response.status(200).json({
                status: "error",
                message: "User already exists"
            })
            return
        }

        const password_hash = await hashPassword(password)

        const insertSql = `
            INSERT INTO admin_users (username, password_raw, password_hash, employee_id, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, 'active', NOW(), NOW())
        `
        await dbQuery(insertSql, [username, password, password_hash, employeeID], database)

        response.status(200).json({
            status: "success",
            message: "Admin user created successfully"
        })

    } catch (error: any) {
        console.log(error)
        response.status(500).json({
            status: "error",
            message: error.message || 'Failed to create admin user'
        })
    }
}

export default AddNewAdminUserController
