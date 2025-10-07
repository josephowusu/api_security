import Express from 'express'
import MySQL from 'mysql'
import { dbQuery } from '../../modules/Functions'

const GetEmployeeController = async (database:MySQL.Connection|null, request:Express.Request, response:Express.Response) => {
    try {
        const sql = `SELECT * FROM employees`;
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

export default GetEmployeeController