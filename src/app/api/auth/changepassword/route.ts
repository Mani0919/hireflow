import { parsechangepassword, parseforgotpasswordInput } from "@/server/auth/auth.schema";
import { changePassword } from "@/server/auth/auth.service";
import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";


export async function PUT(req:Request)
{
    try {
        const input=await parsechangepassword(await req.json())
        const user=authenticate(req)
        const res=await changePassword(Number(user.userId),input)
        return Response.json(res)
    } catch (error) {
        return handleApiError(error)
    }
}