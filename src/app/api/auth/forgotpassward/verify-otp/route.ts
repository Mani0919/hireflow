import { parseVerifyOtpInput } from "@/server/auth/auth.schema";
import { forgotPasswordVerifyOTP } from "@/server/auth/auth.service";
import { handleApiError } from "@/server/errors/api-error";



export async function POST(req:Request)
{
    try {
        const input=await parseVerifyOtpInput(await req.json())
       
        const res=await forgotPasswordVerifyOTP(input)
        return Response.json(res)
    } catch (error) {
        return handleApiError(error)
    }
}