import { supabase } from "../lib/supabaseClient";
import { getUserId } from "../lib/user";

// Upload image to Supabase Storage
export async function uploadFamilyImage(file, familyId) {
  const fileName = `${familyId}-${Date.now()}.jpg`;

  const { data, error } = await supabase.storage
    .from("family-images")
    .upload(fileName, file);

  if (error) throw error;

  return supabase.storage
    .from("family-images")
    .getPublicUrl(fileName).data.publicUrl;
}

// Save embedding + metadata to DB
export async function saveFamilyMember({ name, relation, image_url, embedding }) {
  const user_id = getUserId();
  if (!user_id) throw new Error("User not logged in.");

  const { data, error } = await supabase
    .from("family_profiles")
    .insert({
      user_id,
      name,
      relation,
      image_url,
      embedding
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

// Fetch all family profiles
export async function getFamilyMembers() {
  const { data, error } = await supabase
    .from("face_embeddings")
    .select("*")
    .eq("category", "family")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}


// Delete member
export async function deleteFamilyMember(id) {
  const { error } = await supabase
    .from("family_profiles")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
