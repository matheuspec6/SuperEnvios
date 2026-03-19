import { Queue } from "bullmq"

const queues = new Map<string, Queue>()

export function getQueue(url?: string, name: string = "sendMessages"): Queue {
  const redisUrl = url || process.env.REDIS_URL || "redis://127.0.0.1:6379"
  const key = `${name}:${redisUrl}`
  if (!queues.has(key)) {
    queues.set(key, new Queue(name, {
      connection: { url: redisUrl },
      defaultJobOptions: {
        attempts: 5,
        backoff: { type: "exponential", delay: 10000 },
        removeOnComplete: { count: 1000, age: 24 * 3600 },
        removeOnFail: { count: 5000, age: 7 * 24 * 3600 },
      },
    }))
  }
  return queues.get(key)!
}
