import { connection } from "next/server";
import { contentRepository } from "@/features/admin/content.repository";

export async function getPublicCmsStore() {
  await connection();
  return contentRepository.readStore();
}

export async function getPublicNews() {
  await connection();
  return contentRepository.getSection("news");
}

export async function getPublicEvents() {
  await connection();
  return contentRepository.getSection("events");
}

export async function getPublicGallery() {
  await connection();
  return contentRepository.getSection("gallery");
}

export async function getPublicStructure() {
  await connection();
  return contentRepository.getSection("structure");
}

export async function getPublicBranches() {
  await connection();
  return contentRepository.getSection("branches");
}

export async function getPublicProfile() {
  await connection();
  return contentRepository.getSection("profile");
}