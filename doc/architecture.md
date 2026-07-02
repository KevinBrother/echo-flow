# Echo Flow 技术架构设计

## 1. 文档目的

本文档描述 Echo Flow 普通话跟读发音评测 App 第一版 MVP 的技术架构。重点是 Flutter 移动端、本地 SQLite、本地模型评分、录音播放、历史记录，以及为了后续云端文本和云端评分扩展而设计的 Bridge 抽象。

本文与 `doc/prd.md` 配套：

- `doc/prd.md` 说明产品需求与验收标准。
- 本文说明实现边界、模块划分、核心接口与数据流。

## 2. 架构原则

### 2.1 本地优先

第一版采用本地优先架构：

- 文本数据来自本地 SQLite。
- 用户手动添加文本保存到本地 SQLite。
- 录音文件保存在本地。
- 评分结果与历史记录保存在本地。
- 发音评分优先调用本地模型。

### 2.2 Bridge 抽象

为了后续扩展，第一版必须在以下能力上提供 Bridge 抽象：

- 文本来源：本地 SQLite -> 后续云端文本。
- 评分来源：本地模型 -> 后续云端评分。
- 录音与播放：Flutter 插件实现 -> 可替换平台能力。
- 标准发音：本地资源/TTS -> 后续云端标准音。

UI 层不得直接依赖 SQLite、模型脚本或具体音频插件实现。

### 2.3 MVP 不过度设计

第一版不实现课程、关卡、难度驱动学习路径，不实现账号与云同步。可以在数据结构中保留可选字段，但业务逻辑不围绕这些字段展开。

## 3. 推荐分层

```text
Presentation Layer
  Flutter Pages / Widgets
  ViewModels / Controllers

Domain Layer
  Entities
  Use Cases
  Bridge Interfaces

Data Layer
  SQLite Data Sources
  Local Model Adapter
  Audio Adapter
  Repository / Bridge Implementations

Platform / Native Layer
  Recorder Plugin
  Playback Plugin
  Local Model Runtime
  File System
```

## 4. 模块划分

### 4.1 Presentation Layer

负责页面展示和用户交互。

建议页面：

```text
lib/features/practice/pages/home_page.dart
lib/features/practice/pages/practice_page.dart
lib/features/practice/pages/recording_page.dart
lib/features/practice/pages/scoring_page.dart
lib/features/practice/pages/result_page.dart
lib/features/practice/widgets/char_detail_sheet.dart
lib/features/history/pages/history_page.dart
lib/features/settings/pages/settings_page.dart
```

职责：

- 展示文本列表。
- 展示练习文本与录音状态。
- 展示评分结果。
- 打开单字纠错弹层。
- 展示历史记录。
- 修改通过线设置。

### 4.2 Domain Layer

负责核心业务对象和用例，不依赖 Flutter UI、SQLite 或模型实现。

建议目录：

```text
lib/domain/entities/text_item.dart
lib/domain/entities/text_unit.dart
lib/domain/entities/practice_session.dart
lib/domain/entities/char_score.dart
lib/domain/bridges/text_bridge.dart
lib/domain/bridges/scoring_bridge.dart
lib/domain/bridges/audio_recorder_bridge.dart
lib/domain/bridges/audio_playback_bridge.dart
lib/domain/bridges/standard_pronunciation_bridge.dart
lib/domain/use_cases/list_texts.dart
lib/domain/use_cases/add_text.dart
lib/domain/use_cases/start_practice.dart
lib/domain/use_cases/score_recording.dart
lib/domain/use_cases/save_practice_session.dart
lib/domain/use_cases/list_history.dart
```

### 4.3 Data Layer

负责本地 SQLite、本地文件、本地模型和具体插件适配。

建议目录：

```text
lib/data/local/app_database.dart
lib/data/local/text_dao.dart
lib/data/local/practice_session_dao.dart
lib/data/local/char_score_dao.dart
lib/data/bridges/local_sqlite_text_bridge.dart
lib/data/bridges/local_model_scoring_bridge.dart
lib/data/bridges/flutter_audio_recorder_bridge.dart
lib/data/bridges/flutter_audio_playback_bridge.dart
lib/data/bridges/local_standard_pronunciation_bridge.dart
```

## 5. 核心数据模型

### 5.1 TextItem

文本条目。第一版来自本地 SQLite 或用户手动添加，后续可以来自云端。

```dart
class TextItem {
  final String id;
  final String title;
  final String content;
  final String language; // MVP: zh-CN
  final TextSource source;
  final String? author;
  final String? dynasty;
  final String? level;
  final DateTime createdAt;
  final DateTime updatedAt;
}

enum TextSource {
  local,
  manual,
  cloud,
}
```

### 5.2 TextUnit

用于逐字展示和评分对齐。

```dart
class TextUnit {
  final int index;
  final String char;
  final String? pinyin;
  final int? tone; // 1, 2, 3, 4
  final bool isPunctuation;
}
```

### 5.3 PracticeSession

一次练习记录。

```dart
class PracticeSession {
  final String id;
  final String textId;
  final String audioPath;
  final int totalScore;
  final int durationMs;
  final int threshold;
  final int passedCount;
  final int totalCount;
  final DateTime createdAt;
}
```

### 5.4 CharScore

单字评分结果。

```dart
class CharScore {
  final String sessionId;
  final int index;
  final String char;
  final String pinyin;
  final int tone; // 1, 2, 3, 4
  final int score; // 0-100
  final int timeStartMs;
  final int timeEndMs;
  final List<double>? userToneCurve;
  final List<double>? standardToneCurve;
  final String? tip;
}
```

### 5.5 ScoringResult

模型评分返回值，保存前可转换为 `PracticeSession` 和 `CharScore`。

```dart
class ScoringResult {
  final int totalScore;
  final int durationMs;
  final List<CharScoreDraft> chars;
}

class CharScoreDraft {
  final int index;
  final String char;
  final String pinyin;
  final int tone;
  final int score;
  final int timeStartMs;
  final int timeEndMs;
  final List<double>? userToneCurve;
  final List<double>? standardToneCurve;
  final String? tip;
}
```

## 6. Bridge 接口设计

### 6.1 TextBridge

负责文本读写。UI 和 Use Case 只能依赖该接口。

```dart
abstract interface class TextBridge {
  Future<List<TextItem>> listTexts();
  Future<TextItem?> getText(String id);
  Future<TextItem> addText(AddTextInput input);
  Future<TextItem> updateText(String id, UpdateTextInput input);
  Future<void> deleteText(String id);
}

class AddTextInput {
  final String title;
  final String content;
  final String language;
  final String? author;
  final String? dynasty;
  final String? level;
}

class UpdateTextInput {
  final String? title;
  final String? content;
  final String? author;
  final String? dynasty;
  final String? level;
}
```

第一版实现：

```dart
class LocalSqliteTextBridge implements TextBridge {
  final TextDao dao;
}
```

后续可增加：

```dart
class CloudTextBridge implements TextBridge {
  final CloudTextApi api;
}
```

如果未来要合并本地和云端，可以增加组合实现：

```dart
class CompositeTextBridge implements TextBridge {
  final TextBridge local;
  final TextBridge remote;
}
```

### 6.2 ScoringBridge

负责发音评分。调用方提供文本与录音文件，返回评分结果。

```dart
abstract interface class ScoringBridge {
  Future<ScoringResult> score(ScoringRequest request);
}

class ScoringRequest {
  final TextItem text;
  final List<TextUnit> units;
  final String audioPath;
  final String language; // MVP: zh-CN
}
```

第一版实现：

```dart
class LocalModelScoringBridge implements ScoringBridge {
  final LocalModelRunner runner;
}
```

后续可增加：

```dart
class CloudScoringBridge implements ScoringBridge {
  final CloudScoringApi api;
}
```

### 6.3 AudioRecorderBridge

负责录音。

```dart
abstract interface class AudioRecorderBridge {
  Future<void> start(AudioRecordOptions options);
  Future<RecordedAudio> stop();
  Future<void> cancel();
  Stream<RecordingState> watchState();
}

class AudioRecordOptions {
  final String outputPath;
  final int sampleRate;
  final int channels;
}

class RecordedAudio {
  final String path;
  final int durationMs;
}

class RecordingState {
  final bool isRecording;
  final int durationMs;
  final List<double> waveform;
}
```

### 6.4 AudioPlaybackBridge

负责播放完整录音或片段。

```dart
abstract interface class AudioPlaybackBridge {
  Future<void> playFile(String audioPath);
  Future<void> playSegment(String audioPath, int startMs, int endMs);
  Future<void> stop();
}
```

### 6.5 StandardPronunciationBridge

负责标准发音。

```dart
abstract interface class StandardPronunciationBridge {
  Future<StandardPronunciation?> getPronunciation(StandardPronunciationRequest request);
}

class StandardPronunciationRequest {
  final String char;
  final String pinyin;
  final int tone;
  final String language;
}

class StandardPronunciation {
  final String audioPath;
  final List<double>? toneCurve;
}
```

MVP 可选实现：

- 本地预置标准音频资源。
- 系统 TTS。
- 本地模型或语音服务生成。

若无法提供标准音频，UI 必须显示不可播放状态，不能静默失败。

## 7. SQLite 设计

### 7.1 texts 表

```sql
CREATE TABLE texts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  language TEXT NOT NULL,
  source TEXT NOT NULL,
  author TEXT,
  dynasty TEXT,
  level TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

### 7.2 practice_sessions 表

```sql
CREATE TABLE practice_sessions (
  id TEXT PRIMARY KEY,
  text_id TEXT NOT NULL,
  audio_path TEXT NOT NULL,
  total_score INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL,
  threshold INTEGER NOT NULL,
  passed_count INTEGER NOT NULL,
  total_count INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY(text_id) REFERENCES texts(id)
);
```

### 7.3 char_scores 表

```sql
CREATE TABLE char_scores (
  session_id TEXT NOT NULL,
  char_index INTEGER NOT NULL,
  char TEXT NOT NULL,
  pinyin TEXT NOT NULL,
  tone INTEGER NOT NULL,
  score INTEGER NOT NULL,
  time_start_ms INTEGER NOT NULL,
  time_end_ms INTEGER NOT NULL,
  user_tone_curve_json TEXT,
  standard_tone_curve_json TEXT,
  tip TEXT,
  PRIMARY KEY(session_id, char_index),
  FOREIGN KEY(session_id) REFERENCES practice_sessions(id)
);
```

### 7.4 settings 表

```sql
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
```

MVP 设置项：

```text
pass_threshold = 60
language = zh-CN
theme = zhusha 或 light，可选
```

## 8. 核心业务流程

### 8.1 获取文本列表

```text
HomePage
  -> ListTextsUseCase
    -> TextBridge.listTexts()
      -> LocalSqliteTextBridge
        -> TextDao.queryAll()
```

### 8.2 添加文本

```text
AddTextPage 或 HomePage Add Dialog
  -> AddTextUseCase
    -> TextBridge.addText(input)
      -> LocalSqliteTextBridge
        -> TextDao.insert()
```

### 8.3 录音与评分

```text
PracticePage
  -> AudioRecorderBridge.start()
  -> RecordingPage
  -> AudioRecorderBridge.stop()
  -> ScoringPage
    -> ScoreRecordingUseCase
      -> TextUnitBuilder.build(text)
      -> ScoringBridge.score(text, units, audioPath)
      -> SavePracticeSessionUseCase
        -> PracticeSessionDao.insert()
        -> CharScoreDao.insertMany()
  -> ResultPage
```

### 8.4 单字纠错播放

```text
ResultPage 点击 CharScore
  -> CharDetailSheet
    -> 播放我的发音
      -> AudioPlaybackBridge.playSegment(audioPath, timeStartMs, timeEndMs)
    -> 播放标准发音
      -> StandardPronunciationBridge.getPronunciation(char, pinyin, tone)
      -> AudioPlaybackBridge.playFile(standardAudioPath)
```

### 8.5 历史记录

```text
HistoryPage
  -> ListHistoryUseCase
    -> PracticeSessionDao.queryRecentWithText()
```

MVP 历史页只需要列表。如果后续需要历史详情页，可按 `sessionId` 查询 `PracticeSession + CharScore[]`。

## 9. 评分状态与颜色规则

### 9.1 通过线

通过线由设置决定，默认 60。

可选值：

```text
50, 60, 70, 80, 90
```

### 9.2 字级状态

```dart
enum ScoreStatus {
  passed,
  warning,
  failed,
}

ScoreStatus getScoreStatus(int score, int threshold) {
  if (score >= threshold) return ScoreStatus.passed;
  if (score >= threshold - 15) return ScoreStatus.warning;
  return ScoreStatus.failed;
}
```

### 9.3 总分状态

总分 `totalScore >= threshold` 时为通过，否则未通过。

## 10. TextUnit 构建

MVP 至少需要把文本拆成逐字单元，并识别标点：

```dart
final punctuationPattern = RegExp(r'[，。、！？,.!?]');
```

构建规则：

- 每个汉字为一个 `TextUnit`。
- 标点为 `isPunctuation = true`。
- 拼音和声调可以来自：
  - 文本预处理结果。
  - 本地词典。
  - 模型评分结果。

如果练习页在评分前无法得到拼音，允许先只展示汉字；评分后结果页必须使用模型返回或预处理得到的拼音与声调。

## 11. 本地模型适配

`doc/resource.md` 记录了模型 Demo：

```text
https://github.com/KevinBrother/helloworld/blob/ai-base/ai-base/hf/model/local/voice/asr2.py
```

实现前必须确认该 Demo 的实际输入输出结构。架构上不直接绑定该脚本，而是通过 `LocalModelRunner` 封装。

建议适配层：

```dart
abstract interface class LocalModelRunner {
  Future<LocalModelRawResult> run(LocalModelInput input);
}

class LocalModelInput {
  final String text;
  final String audioPath;
  final String language;
}

class LocalModelRawResult {
  final Map<String, Object?> json;
}
```

`LocalModelScoringBridge` 负责把 `LocalModelRawResult` 转换为领域层 `ScoringResult`。

### 11.1 模型最低输出要求

本地模型或适配层必须产出：

- 总分或可计算总分的字级分数。
- 每个字的 index。
- 每个字的 char。
- 每个字的 pinyin。
- 每个字的 tone。
- 每个字的 score。
- 每个字的 timeStartMs。
- 每个字的 timeEndMs。

可选输出：

- userToneCurve。
- standardToneCurve。
- tip。
- 错误类型：漏读、重读、错读、声调偏差等。

## 12. 错误处理

### 12.1 文本加载失败

页面展示：

```text
文本加载失败，请重试。
```

操作：

- 重试。

### 12.2 录音权限缺失

页面展示：

```text
无法使用麦克风，请在系统设置中开启录音权限。
```

操作：

- 打开系统设置。
- 返回。

### 12.3 评分失败

页面展示：

```text
发音分析失败，请重新录音或稍后再试。
```

操作：

- 重新录音。
- 重试评分。

### 12.4 标准音缺失

页面展示：

```text
当前字的标准发音暂不可用。
```

操作：

- 禁用标准音播放按钮。

### 12.5 历史为空

页面展示：

```text
更多记录将在练习后显示。
```

## 13. 状态管理建议

不强制指定状态管理库。建议第一版按项目实际栈选择：

- Riverpod。
- Bloc。
- Provider。

无论选择哪种，页面状态建议拆分：

```text
HomeState
PracticeState
RecordingState
ScoringState
ResultState
HistoryState
SettingsState
```

核心状态流：

```text
PracticeState(selectedText)
RecordingState(isRecording, durationMs, waveform)
ScoringState(isLoading, error)
ResultState(session, charScores, threshold, selectedChar)
```

## 14. 后续扩展点

### 14.1 云端文本

新增 `CloudTextBridge`，保持 `TextBridge` 接口不变。

### 14.2 云端评分

新增 `CloudScoringBridge`，保持 `ScoringBridge` 接口不变。

### 14.3 多语言

扩展字段：

- `TextItem.language`
- `ScoringRequest.language`
- `StandardPronunciationRequest.language`

后续增加语言配置和不同语言的评分模型。

### 14.4 课程、关卡、难度

MVP 的 `level` 只是展示字段。后续如需课程体系，应新增：

```text
Course
LessonGroup
LevelProgress
```

不要把 MVP 的文本列表直接改造成课程系统。

### 14.5 历史详情

MVP 历史页展示列表。后续可新增历史详情页，通过 `sessionId` 读取完整字级结果和录音。

## 15. 实现顺序建议

1. 定义领域实体与 Bridge 接口。
2. 建立 SQLite 表与本地 DAO。
3. 实现 `LocalSqliteTextBridge`。
4. 实现首页文本列表和手动添加文本。
5. 实现录音与录音中页面。
6. 接入 `ScoringBridge` 的 mock 实现，先跑通结果页。
7. 实现结果页和单字纠错弹层。
8. 实现历史记录保存与列表。
9. 替换 mock scoring 为本地模型适配。
10. 完善标准发音播放能力。
11. 补充错误状态与验收测试。

## 16. 测试建议

### 16.1 单元测试

- `getScoreStatus(score, threshold)`。
- TextUnit 标点识别。
- ScoringResult 到 PracticeSession/CharScore 的转换。
- TextBridge 的 SQLite 实现。
- 历史记录查询排序。

### 16.2 Widget 测试

- 首页文本列表展示。
- 练习页点击录音进入录音中。
- 结果页调整通过线后状态更新。
- 点击字打开单字详情弹层。
- 历史为空展示空状态。

### 16.3 集成测试

- 添加文本 -> 选择文本 -> 录音 -> mock 评分 -> 结果展示 -> 保存历史。
- 点击低分字 -> 播放用户片段 -> 播放标准音。

### 16.4 模型适配测试

使用固定文本和固定音频样例验证：

- 模型输出可以被解析。
- 字符数与文本单元可对齐。
- 每个非标点字有 score、timeStartMs、timeEndMs。
- 总分计算稳定。

## 17. 与本地 web 原型的对应关系

本地 web 原型 `doc/Language Learning App Design/src/app/App.tsx` 中的主要结构可映射如下：

| Web 原型 | Flutter MVP |
| --- | --- |
| `HomeScreen` | `HomePage` |
| `PracticeScreen` | `PracticePage` |
| `RecordingScreen` | `RecordingPage` |
| `ResultsScreen` | `ResultPage` |
| `CharDetail` | `CharDetailSheet` |
| `HistoryScreen` | `HistoryPage` |
| `SettingsScreen` | `SettingsPage` |
| `THEMES` | Flutter theme tokens，可选 |
| `LESSONS` | SQLite `texts` seed data |
| `RESULTS` | `ScoringBridge` mock result |
| `HISTORY_DATA` | SQLite `practice_sessions` query result |

