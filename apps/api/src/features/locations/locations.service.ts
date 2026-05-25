import { AppError } from "../../lib/errors";
import * as locationsRepo from "./locations.repository";

export function listLocations() {
  return locationsRepo.findAll();
}

export async function getLocation(id: string) {
  const location = await locationsRepo.findById(id);
  if (!location) throw new AppError(404, "NOT_FOUND", "Location not found");
  return location;
}

export function createLocation(data: { name: string; address?: string | null; isActive?: boolean }) {
  return locationsRepo.create(data);
}

export async function updateLocation(
  id: string,
  data: { name?: string; address?: string | null; isActive?: boolean },
) {
  await getLocation(id);
  return locationsRepo.update(id, data);
}
