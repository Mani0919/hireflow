import { parseforgotpasswordInput } from "@/server/auth/auth.schema";
import { forgotPassword } from "@/server/auth/auth.service";
import { handleApiError } from "@/server/errors/api-error";



export async function POST(req:Request)
{
    try {
        const input=await parseforgotpasswordInput(await req.json())
        const res=await forgotPassword(input)

        return Response.json(res)
    } catch (error) {
        return handleApiError(error)
    }
}