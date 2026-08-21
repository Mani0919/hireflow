import "dotenv/config";
import { prisma } from "@/lib/prisma";

async function main() {
  const user = await prisma.user.create({
    data:{
        name:"mani",
        email:"mani@gmail.com",
        role:"CANDIDATE",
        password:"123"
    }
  })

  console.log(user);
}

main();