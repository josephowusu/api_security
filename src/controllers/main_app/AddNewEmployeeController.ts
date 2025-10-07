import Express from 'express'
import MySQL from 'mysql'
import { dbQuery } from '../../modules/Functions'

const AddNewEmployeeController = async (database:MySQL.Connection|null, request:Express.Request, response:Express.Response) => {
    const { first_name, other_names, last_name, email, phone, date_of_birth } = request.body

    if (!first_name || !last_name || !email || !phone || !date_of_birth) {
        response.status(200).json({
			status: "error",
			message: 'Some fields are required'
		})
		return
    }
    try {
        const checkSql = `SELECT * FROM employees WHERE email = ? OR phone = ? LIMIT 1`
        const existing: any = await dbQuery(checkSql, [email, phone], database)

        if (existing && existing.length > 0) {
            response.status(200).json({
                status: "error",
                message: "Employee with this email or phone already exists"
            })
            return
        }

        const unique_emp_id = `EMP${Date.now().toString().slice(-6)}`
        const insertSql = `
            INSERT INTO employees (first_name, other_names, last_name, email, phone, date_of_birth, unique_emp_id, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())
        `;
        const result: any = await dbQuery(insertSql, [first_name, other_names, last_name, email, phone, date_of_birth, unique_emp_id], database);

        response.status(200).json({
            status: "success",
            message: "Login successful"
        })
        
    } catch (error:any) {
        console.log(error)
        response.status(500).json({
			status: "error",
			message: error.message || 'Login failed'
		})
    }
}

export default AddNewEmployeeController