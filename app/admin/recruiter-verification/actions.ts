"use server";

import { revalidatePath } from "next/cache";
import { RecruiterVerificationService } from "@services/recruiterVerificationService";
import { OrganizationService } from "@services/organizationService";
import { createClient } from "@lib/supabase/server";

export async function searchOrganizationsAction(query: string) {
  try {
    const supabase = await createClient();
    const orgs = await OrganizationService.listOrganizations(query, undefined, supabase);
    return { success: true, data: orgs };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

export async function approveApplicationAction(id: string, orgId: string) {
  try {
    if (!orgId) {
      return { success: false, error: "Organization selection is required" };
    }
    const supabase = await createClient();
    await RecruiterVerificationService.approveApplication(id, orgId, supabase);
    revalidatePath("/admin/recruiter-verification");
    revalidatePath(`/admin/recruiter-verification/${id}`);
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    const err = error as Error;
    return { success: false, error: err.message || "Failed to approve application" };
  }
}

export async function rejectApplicationAction(id: string, reason: string) {
  try {
    if (!reason || reason.trim() === "") {
      return { success: false, error: "Rejection reason is required" };
    }
    const supabase = await createClient();
    await RecruiterVerificationService.rejectApplication(id, reason, supabase);
    revalidatePath("/admin/recruiter-verification");
    revalidatePath(`/admin/recruiter-verification/${id}`);
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    const err = error as Error;
    return { success: false, error: err.message || "Failed to reject application" };
  }
}

export async function requestMoreInfoAction(id: string, requestMsg: string) {
  try {
    if (!requestMsg || requestMsg.trim() === "") {
      return { success: false, error: "More info request message is required" };
    }
    const supabase = await createClient();
    await RecruiterVerificationService.requestMoreInfo(id, requestMsg, supabase);
    revalidatePath("/admin/recruiter-verification");
    revalidatePath(`/admin/recruiter-verification/${id}`);
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    const err = error as Error;
    return { success: false, error: err.message || "Failed to request more info" };
  }
}
