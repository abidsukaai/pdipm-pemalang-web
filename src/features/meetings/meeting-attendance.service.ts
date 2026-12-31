import { Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { contentService } from "@/features/admin/content.service";
import {
  MeetingSessionItem,
  RosterPresetItem,
  validateMeetingSessions,
} from "@/features/meetings/meeting-attendance.dto";

const MEETING_SNAPSHOT_KEY = "internal_meeting_attendance";

export const meetingAttendanceService = {
  async listSessions(): Promise<MeetingSessionItem[]> {
    const row = await prisma.cmsSnapshot.findUnique({
      where: { key: MEETING_SNAPSHOT_KEY },
      select: { payload: true },
    });

    if (!row || !Array.isArray(row.payload)) {
      return [];
    }

    return row.payload as unknown as MeetingSessionItem[];
  },

  async saveSessions(
    raw: unknown,
    actorName?: string
  ): Promise<MeetingSessionItem[]> {
    const cleaned = validateMeetingSessions(raw, actorName);

    await prisma.cmsSnapshot.upsert({
      where: { key: MEETING_SNAPSHOT_KEY },
      update: {
        payload: cleaned as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: MEETING_SNAPSHOT_KEY,
        payload: cleaned as unknown as Prisma.InputJsonValue,
      },
    });

    return cleaned;
  },

  /** Ambil daftar pengurus aktif langsung dari Struktur PD IPM agar ceklis rapat cepat */
  async getStructureRoster(): Promise<RosterPresetItem[]> {
    try {
      const structure = await contentService.getSection("structure");
      const roster: RosterPresetItem[] = [];
      const seen = new Set<string>();

      const pushUnique = (name: string, division: string, role: string) => {
        const cleanName = name.trim();
        if (!cleanName || cleanName === "-") return;
        const key = `${cleanName.toLowerCase()}::${division.toLowerCase()}`;
        if (seen.has(key)) return;
        seen.add(key);
        roster.push({ name: cleanName, division, role });
      };

      const ph = structure.pimpinanHarian;
      pushUnique(ph.ketuaUmum.name, "Pimpinan Harian", ph.ketuaUmum.roleTitle);
      pushUnique(
        ph.sekretarisUmum.name,
        "Pimpinan Harian",
        ph.sekretarisUmum.roleTitle
      );
      pushUnique(
        ph.bendahara1.name,
        "Pimpinan Harian",
        ph.bendahara1.roleTitle
      );
      pushUnique(
        ph.bendahara2.name,
        "Pimpinan Harian",
        ph.bendahara2.roleTitle
      );

      for (const bidang of structure.bidangList) {
        const divName = bidang.shortTitle || bidang.fullName;
        pushUnique(bidang.ketuaBidang, divName, "Ketua Bidang");
        pushUnique(bidang.sekretarisBidang, divName, "Sekretaris Bidang");
        for (const anggota of bidang.anggota) {
          pushUnique(anggota, divName, "Anggota Bidang");
        }
      }

      return roster;
    } catch {
      return [];
    }
  },
};
