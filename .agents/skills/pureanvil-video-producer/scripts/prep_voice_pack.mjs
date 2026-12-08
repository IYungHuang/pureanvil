import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const DEFAULT_VOICE = 'Puck';
export const DEFAULT_MODEL = 'gemini-3.8-flash-tts';
export const DEFAULT_LANGUAGE = 'zh-TW';
export const DEFAULT_STYLE =
  'Energetic, natural, witty Taiwanese tech YouTuber speaking Mandarin at a brisk, clear, engaging pace';

function measureAndBuildTimeline(workDir, segments) {
  const rawDir = path.join(workDir, 'audio_raw');
  const cleanDir = path.join(workDir, 'audio');
  fs.mkdirSync(cleanDir, { recursive: true });

  let cursor = 0.20;
  const items = [];
  for (const seg of segments) {
    const rawWav = path.join(rawDir, `${seg.id}.wav`);
    if (!fs.existsSync(rawWav)) {
      throw new Error(`Missing raw voiceover file: ${rawWav}`);
    }
    const cleanWav = path.join(cleanDir, `${seg.id}.wav`);
    execFileSync('ffmpeg', [
      '-y', '-i', rawWav,
      '-af', 'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,areverse',
      cleanWav,
    ], { stdio: 'pipe' });

    const durStr = execFileSync('ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      cleanWav,
    ], { encoding: 'utf8' }).trim();
    const duration = Number(durStr);
    const gapAfter = seg.gapAfter ?? 0.42;
    const startSec = Number(cursor.toFixed(3));
    const endSec = Number((cursor + duration).toFixed(3));
    items.push({
      ...seg,
      wavPath: cleanWav,
      durationSec: Number(duration.toFixed(3)),
      startSec,
      endSec,
      sceneEndSec: Number((endSec + gapAfter).toFixed(3)),
    });
    cursor = endSec + gapAfter;
  }

  const timeline = {
    voice: DEFAULT_VOICE,
    model: DEFAULT_MODEL,
    totalDurationSec: Number((cursor + 0.35).toFixed(3)),
    segments: items,
  };
  const outJson = path.join(workDir, 'timeline.json');
  fs.writeFileSync(outJson, JSON.stringify(timeline, null, 2));
  console.log(`Wrote timeline.json (totalDurationSec=${timeline.totalDurationSec}s) -> ${outJson}`);
  return timeline;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const workDir = path.resolve(process.argv[2] || '.');
  const mode = process.argv[3] || '--manual';
  const segPath = path.join(workDir, 'segments.json');
  if (!fs.existsSync(segPath)) {
    console.error(`Missing ${segPath}. Expected JSON array of { id, text, gapAfter? }`);
    process.exit(1);
  }
  const segments = JSON.parse(fs.readFileSync(segPath, 'utf8'));
  const rawDir = path.join(workDir, 'audio_raw');
  fs.mkdirSync(rawDir, { recursive: true });

  if (mode === '--manual') {
    const lines = [
      '# PureAnvil 手動配音清單（Google AI Studio Speech）',
      '',
      `- **直達網址**：https://aistudio.google.com/generate-speech （右側 Mode 選 **Single-speaker audio**、Model 選 \`${DEFAULT_MODEL}\`）`,
      `- **Voice（音色）**：\`${DEFAULT_VOICE}\``,
      `- **Language**：\`${DEFAULT_LANGUAGE}\``,
      '- **Style Instructions（直接複製貼上）**：',
      '```text',
      DEFAULT_STYLE,
      '```',
      '',
      `請依序生成以下 ${segments.length} 段語音，下載 \`.wav\` 後存入 \`${rawDir}/\`：`,
      '',
    ];
    for (const s of segments) {
      lines.push(`## \`${s.id}.wav\``);
      lines.push('```text');
      lines.push(s.text);
      lines.push('```');
      lines.push('');
    }
    const mdPath = path.join(workDir, 'voice_prompts.md');
    fs.writeFileSync(mdPath, lines.join('\n'));
    console.log('Generated manual Google AI Studio prompt sheet:', mdPath);
  } else if (mode === '--api') {
    for (const s of segments) {
      const outRaw = path.join(rawDir, `${s.id}.wav`);
      console.log(`Synthesizing [${s.id}] via gemini-api tts (${DEFAULT_VOICE})...`);
      execFileSync('gemini-api', [
        'tts', s.text,
        '--language', DEFAULT_LANGUAGE,
        '--voice', DEFAULT_VOICE,
        '--style', DEFAULT_STYLE,
        '--out', outRaw,
      ], { stdio: 'inherit' });
    }
    measureAndBuildTimeline(workDir, segments);
  } else if (mode === '--draft-mac-say') {
    for (const s of segments) {
      const aiff = path.join(rawDir, `${s.id}.aiff`);
      const outRaw = path.join(rawDir, `${s.id}.wav`);
      execFileSync('say', ['-v', 'Meijia', '-r', '215', '-o', aiff, s.text]);
      execFileSync('ffmpeg', ['-y', '-i', aiff, '-ar', '24000', '-ac', '1', outRaw], { stdio: 'pipe' });
      fs.rmSync(aiff, { force: true });
    }
    measureAndBuildTimeline(workDir, segments);
  } else if (mode === '--measure') {
    measureAndBuildTimeline(workDir, segments);
  } else {
    console.error('Unknown mode. Use --manual | --api | --draft-mac-say | --measure');
    process.exit(1);
  }
}
