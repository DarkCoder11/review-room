/**
 * Fails when the code uses something that its library marks as deprecated.
 * TypeScript knows this but shows it only in an editor, as a crossed out name,
 * and Biome sees imports only and not methods.
 */
import { relative } from "node:path";
import ts from "typescript";

const readConfig = (): ts.ParsedCommandLine => {
  const { config } = ts.readConfigFile("tsconfig.json", ts.sys.readFile);

  return ts.parseJsonConfigFileContent(config, ts.sys, process.cwd());
};

const readSnapshot = (file: string): ts.IScriptSnapshot | undefined => {
  const text = ts.sys.readFile(file);

  return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
};

const createService = ({
  fileNames,
  options,
}: ts.ParsedCommandLine): ts.LanguageService =>
  ts.createLanguageService({
    getCompilationSettings: () => options,
    getCurrentDirectory: () => process.cwd(),
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    getScriptFileNames: () => fileNames,
    getScriptSnapshot: readSnapshot,
    getScriptVersion: () => "1",
    directoryExists: ts.sys.directoryExists,
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
  });

const describe = (found: ts.DiagnosticWithLocation): string => {
  const { file, start, messageText } = found;
  const { line } = file.getLineAndCharacterOfPosition(start);
  const text = ts.flattenDiagnosticMessageText(messageText, " ");

  return `${relative(process.cwd(), file.fileName)}:${line + 1} ${text}`;
};

const config = readConfig();
const service = createService(config);
const deprecated = config.fileNames
  .flatMap((file) => service.getSuggestionDiagnostics(file))
  .filter(({ reportsDeprecated }) => reportsDeprecated);

if (deprecated.length > 0) {
  console.error(deprecated.map(describe).join("\n"));
  process.exitCode = 1;
}
