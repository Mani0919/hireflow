import { handleApiError } from "@/server/errors/api-error";
import { authenticate } from "@/server/guards/authenticate";
import { authorize } from "@/server/guards/authorize";
import { parseCreateJob, type JobStatus } from "@/server/jobs/job.schema";
import { CreateJob, GetJobs } from "@/server/jobs/jobs.service";
import { ApiError } from "@/server/errors/api-error";

const jobStatuses = ["DRAFT", "OPEN", "CLOSED"] as const;

function isJobStatus(value: string): value is JobStatus {
    return (jobStatuses as readonly string[]).includes(value);
}

export async function GET(req: Request) {
    try {
        const user = authenticate(req);
        authorize(user, "ADMIN", "RECRUITER",
            "CANDIDATE"
        );
        const { searchParams } = new URL(req.url)
        const pageValue = Number(searchParams.get("page") || 1)
        const limitValue = Number(searchParams.get("limit") || 10)
        if (!Number.isInteger(pageValue) || pageValue < 1 || !Number.isInteger(limitValue) || limitValue < 1) {
            throw new ApiError(400, "Invalid pagination parameters")
        }
        const page = pageValue
        const limit = Math.min(100, limitValue)
        const search = searchParams.get("search") ?? ""
        const status = searchParams.get("status")
        const skip = (page - 1) * limit
        let statusValue: JobStatus | undefined;
        if (status) {
            if (!isJobStatus(status)) {
                throw new ApiError(400, "Invalid job status");
            }
            statusValue = status;
        }
        const { list, count } = await GetJobs(limit, skip, search, statusValue, user)
        return Response.json({
            success: true,
            data: list,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        })
    } catch (error) {
        return handleApiError(error)
    }
}

export async function POST(req: Request) {
    try {
        const user = authenticate(req);
        authorize(user, "ADMIN", "RECRUITER");
        const input = parseCreateJob(await req.json(), user.userId)
        const job = await CreateJob(input)
        return Response.json({
            success: true,
            data: job
        })
    } catch (error) {
        return handleApiError(error)
    }
}
