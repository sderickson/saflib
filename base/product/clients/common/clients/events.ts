import { makeProductEventLogger } from "@saflib/vue/lib/events";
import { commonEventLogger } from "@saflib/vue/lib/events";
import type { ProductEvent } from "@saflib/base-spec";

const baseLogger = makeProductEventLogger<ProductEvent>();
baseLogger.onProductEvent(commonEventLogger);

export const eventLogger = baseLogger;
