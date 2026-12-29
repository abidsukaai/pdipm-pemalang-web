import {
  CmsSection,
  CmsStoreData,
  validateBranchesList,
  validateEventsList,
  validateGallerySection,
  validateNewsList,
  validateStructureSection,
} from "@/features/admin/content.dto";
import {
  ContentRepository,
  contentRepository,
} from "@/features/admin/content.repository";
import { validateLibraryList } from "@/features/library/library.dto";
import { ValidationError } from "@/shared/lib/errors";

export class ContentService {
  constructor(private readonly repo: ContentRepository) {}

  async getSection<K extends CmsSection>(section: K): Promise<CmsStoreData[K]> {
    return this.repo.getSection(section);
  }

  async saveSection(section: CmsSection, rawPayload: unknown): Promise<unknown> {
    switch (section) {
      case "news": {
        const validated = validateNewsList(rawPayload);
        let seenFeatured = false;
        const normalized = validated.map((item) => {
          if (item.featured && !seenFeatured) {
            seenFeatured = true;
            return item;
          }
          return { ...item, featured: false };
        });
        return this.repo.updateSection("news", normalized);
      }

      case "events": {
        const validated = validateEventsList(rawPayload);
        return this.repo.updateSection("events", validated);
      }

      case "gallery": {
        const validated = validateGallerySection(rawPayload);
        return this.repo.updateSection("gallery", validated);
      }

      case "structure": {
        const validated = validateStructureSection(rawPayload);
        return this.repo.updateSection("structure", validated);
      }

      case "branches": {
        const validated = validateBranchesList(rawPayload);
        return this.repo.updateSection("branches", validated);
      }

      case "profile": {
        if (!rawPayload || typeof rawPayload !== "object") {
          throw new ValidationError([
            {
              field: "data",
              message: "Format data profil organisasi tidak valid.",
            },
          ]);
        }
        return this.repo.updateSection(
          "profile",
          rawPayload as CmsStoreData["profile"]
        );
      }

      case "library": {
        const validated = validateLibraryList(rawPayload);
        return this.repo.updateSection("library", validated);
      }
    }
  }
}

export const contentService = new ContentService(contentRepository);
