export const parseLogLine = (line) => {
    // Format: 02-10 12:30:00.123  PID  TID L Tag : Message
    // Example: 02-10 14:01:40.894 25680 25779 D Vulkan  : [vulkan_adb_validation]

    // Regex explanation:
    // ^(\S+\s+\S+)   => Timestamp (Date Time)
    // \s+
    // (\d+)          => PID
    // \s+
    // (\d+)          => TID
    // \s+
    // ([A-Z])        => Level
    // \s+
    // ([^:]+?)       => Tag (Lazy match until colon)
    // \s*:           => Separator
    // \s*
    // (.*)$          => Message

    const regex = /^(\S+\s+\S+)\s+(\d+)\s+(\d+)\s+([A-Z])\s+([^:]+?)\s*:\s*(.*)$/;
    const match = line.match(regex);

    if (match) {
        return {
            timestamp: match[1],
            pid: match[2],
            tid: match[3],
            level: match[4],
            tag: match[5].trim(),
            message: match[6],
            raw: line,
        };
    }

    // Fallback for non-matching lines (e.g. stack traces often don't have headers on every line)
    return {
        raw: line,
        message: line,
        level: '?',
        tag: '',
        pid: '',
        timestamp: '',
    };
};
