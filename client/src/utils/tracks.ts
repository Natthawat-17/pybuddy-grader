export interface TrackMeta {
  id: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  badgeClass: string;
}

export const KNOWN_TRACKS: TrackMeta[] = [
  {
    id: 'eng-python',
    label: '🐍 วิศวะพื้นฐาน (Python)',
    shortLabel: 'วิศวะพื้นฐาน (Python)',
    subtitle: 'สำหรับวิศวะสาขาอื่นๆ — ปูพื้นฐาน, Loop, List/Dict, Function, File I/O, NumPy, Pandas',
    badgeClass:
      'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  },
  {
    id: 'rai-cmu-cpp',
    label: '🤖 วิศวะหุ่นยนต์และ AI มช. (C++)',
    shortLabel: 'วิศวะหุ่นยนต์ & AI มช. (C++)',
    subtitle: 'ตรงตามตารางเรียน C++ มช. — Control, Array, Errors, Function II/III, Recursion, Pointer, Dynamic Memory',
    badgeClass:
      'bg-sky-50 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  },
];

export function getTrackMeta(trackId?: string): TrackMeta {
  const found = KNOWN_TRACKS.find((t) => t.id === trackId);
  if (found) return found;
  return {
    id: trackId || 'eng-python',
    label: trackId || 'ทั่วไป',
    shortLabel: trackId || 'ทั่วไป',
    subtitle: 'ชุดโจทย์เพิ่มเติม',
    badgeClass:
      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  };
}
