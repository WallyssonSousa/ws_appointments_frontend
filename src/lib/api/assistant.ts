import { api } from "./client";
import { AssistantConfig, AssistantMessageResponse } from "@/types/api";

export type UpdateAssistantConfigInput = Partial<
  Omit<AssistantConfig, "id" | "establishmentId">
>;

export const assistantApi = {
  getConfig: () => api.get<AssistantConfig>("/api/assistant/config"),
  updateConfig: (data: UpdateAssistantConfigInput) => api.patch<AssistantConfig>("/api/assistant/config", data),
};

export const assistantPublicApi = {
  start: (slug: string, sessionId?: string) =>
    api.post<AssistantMessageResponse>(`/public/assistant/${slug}/start`, { sessionId }, { auth: false }),
  message: (slug: string, sessionId: string, input: string) =>
    api.post<AssistantMessageResponse>(`/public/assistant/${slug}/message`, { sessionId, input }, { auth: false }),
};
