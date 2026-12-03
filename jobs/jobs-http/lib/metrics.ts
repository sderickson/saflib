import { latencyBuckets, getServiceName } from "@saflib/node";
import client from "@prometheus-io/client";
import type { JobStatus } from "@saflib/jobs-db";

export type JobsDeliveryMetricStatus =
  | "succeeded"
  | "retryable-failure"
  | "dead"
  | "timeout";

export type JobsEnqueuedOutcome = "created" | "deduped" | "rejected";

const deliveryHistogram = new client.Histogram({
  name: "jobs_delivery_duration_seconds",
  help: "Duration of job delivery attempts",
  // scheduled: "true" when a cron tick enqueued the job itself (not a job it
  // spawned), so alerts can watch schedules apart from user-driven work.
  labelNames: ["service_name", "operation_id", "scheduled", "status"],
  buckets: latencyBuckets,
});

const enqueuedCounter = new client.Counter({
  name: "jobs_enqueued_total",
  help: "Jobs enqueue outcomes",
  labelNames: ["operation_id", "outcome"],
});

const queueDepthGauge = new client.Gauge({
  name: "jobs_queue_depth",
  help: "Jobs queue depth by status",
  labelNames: ["status"],
});

export interface JobsDeliveryLabels {
  operation_id: string;
  status: JobsDeliveryMetricStatus;
}

/**
 * Start a timer for a delivery attempt; call the returned function with the
 * final status when the attempt completes. `scheduled` is true when a cron
 * tick enqueued the job directly.
 */
export function startJobsDeliveryTimer(
  operation_id: string,
  scheduled: boolean,
): (status: JobsDeliveryMetricStatus) => void {
  const end = deliveryHistogram.startTimer({
    service_name: getServiceName(),
    operation_id: operation_id,
    scheduled: scheduled ? "true" : "false",
  });
  return (status) => {
    end({ status });
  };
}

export function observeJobsEnqueued(
  operation_id: string,
  outcome: JobsEnqueuedOutcome,
): void {
  enqueuedCounter.inc({ operation_id: operation_id, outcome });
}

export function setJobsQueueDepth(counts: { status: JobStatus; count: number }[]): void {
  const seen = new Set<string>();
  for (const row of counts) {
    seen.add(row.status);
    queueDepthGauge.set({ status: row.status }, row.count);
  }
  for (const status of [
    "pending",
    "running",
    "retrying",
    "succeeded",
    "dead",
    "cancelled",
  ] as const) {
    if (!seen.has(status)) {
      queueDepthGauge.set({ status }, 0);
    }
  }
}
