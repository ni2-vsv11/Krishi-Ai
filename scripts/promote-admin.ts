import { usersCollection } from "../lib/db"
import { hashPassword } from "../lib/auth"

async function main() {
  try {
    const email = process.argv[2]
    const password = process.argv[3]
    if (!email) {
      console.error("Usage: pnpm run promote:admin <email> [password]")
      process.exit(1)
    }
    const users = await usersCollection()
    const existing = await users.findOne({ email })
    if (!existing) {
      const now = new Date()
      await users.insertOne({
        name: email.split("@")[0],
        email,
        phoneNumber: "",
        passwordHash: password ? await hashPassword(password) : undefined,
        role: "admin",
        createdAt: now,
      } as any)
      console.log("Created and promoted:", email)
      process.exit(0)
    }
    const update: any = { role: "admin" }
    if (password) update.passwordHash = await hashPassword(password)
    await users.updateOne({ email }, { $set: update })
    console.log("Promoted to admin:", email)
    process.exit(0)
  } catch (e) {
    console.error(e)
    process.exit(1)
  }
}

main()



