import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";
import { parseCreateFeedback, parseId } from "@/server/interviews/interview.schema";
import { createFeedback, getFeedback } from "@/server/interviews/interview.service";



export async function POST(req: Request, { params }: any) {
    try {
        const user = authenticate(req);
        authorize(user, "ADMIN", "RECRUITER");
        const id = await parseId((await params).id)

        const input = parseCreateFeedback((await req.json()))

        const feedback = await createFeedback(input, id, user)
        return Response.json({
            success: true,
            data: feedback
        })
    } catch (error) {
        return handleApiError(error)
    }
}

export async function GET(req: Request, { params }: any) {
    try {
        const user = authenticate(req);
        authorize(user, "ADMIN", "RECRUITER");
        const id = await parseId((await params).id)
        const feedback = await getFeedback(id)
        return Response.json({
            success: true,
            data: feedback
        })
    } catch (error) {
        return handleApiError(error)
    }
}