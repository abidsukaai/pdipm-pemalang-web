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
  SectionWithMeta,
  UpdatedSectionResult,
} from "@/features/admin/content.repository";
import { validateLibraryList } from "@/features/library/library.dto";
import { ValidationError } from "@/shared/lib/errors";

export class ContentService {
  constructor(private readonly repo: ContentRepository) {}

  async getSection<K extends CmsSection>(section: K): Promise<CmsStoreData[K]> {
    return this.repo.getSection(section);
  }

  async getSectionWithMeta<K extends CmsSection>(
    section: K
  ): Promise<SectionWithMeta<K>> {
    return this.repo.getSectionWithMeta(section);
  }

  async saveSectionWithMeta(
    section: CmsSection,
    rawPayload: unknown,
    expectedUpdatedAt?: string
  ): Promise<UpdatedSectionResult<CmsSection>> {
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
        return this.repo.updateSectionWithMeta(
          "news",
          normalized,
          expectedUpdatedAt
        );
      }

      case "events": {
        const validated = validateEventsList(rawPayload);
        return this.repo.updateSectionWithMeta(
          "events",
          validated,
          expectedUpdatedAt
        );
      }

      case "gallery": {
        const validated = validateGallerySection(rawPayload);
        return this.repo.updateSectionWithMeta(
          "gallery",
          validated,
          expectedUpdatedAt
        );
      }

      case "structure": {
        const validated = validateStructureSection(rawPayload);
        return this.repo.updateSectionWithMeta(
          "structure",
          validated,
          expectedUpdatedAt
        );
      }

      case "branches": {
        const validated = validateBranchesList(rawPayload);
        return this.repo.updateSectionWithMeta(
          "branches",
          validated,
          expectedUpdatedAt
        );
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
        return this.repo.updateSectionWithMeta(
          "profile",
          rawPayload as CmsStoreData["profile"],
          expectedUpdatedAt
        );
      }

      case "library": {
        const validated = validateLibraryList(rawPayload);
        return this.repo.updateSectionWithMeta(
          "library",
          validated,
          expectedUpdatedAt
        );
      }
    }
  }

  async saveSection(section: CmsSection, rawPayload: unknown): Promise<unknown> {
    const result = await this.saveSectionWithMeta(section, rawPayload);
    return result.data;
  }
}

export const contentService = new ContentService(contentRepository);
