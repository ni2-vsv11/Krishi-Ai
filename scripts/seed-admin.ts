import { usersCollection } from "../lib/db"
import { hashPassword } from "../lib/auth"

async function main() {
  try {
    const users = await usersCollection()
    const email = "admin11@gmai.com"
    const existing = await users.findOne({ email })
    if (existing) {
      console.log("Admin already exists:", email)
      process.exit(0)
    }
    const passwordHash = await hashPassword("pass@11")
    const now = new Date()
    await users.insertOne({
      name: "Admin",
      email,
      phoneNumber: "",
      passwordHash,
      role: "admin",
      createdAt: now,
    } as any)
    console.log("Seeded admin:", email)
    process.exit(0)
  } catch (e) {
    console.error(e)
    process.exit(1)
  }
}

main()
