/**
 * SCORM 1.2 Runtime API implementation.
 * Exposed as `window.API` so SCO content can discover it via the ADL algorithm.
 */

export interface ScormData {
  [key: string]: string;
}

export type ScormEventCallback = (key: string, value: string) => void;

export class ScormAPI12 {
  private data: ScormData = {};
  private initialized = false;
  private finished = false;
  private lastError = "0";
  private onChange?: ScormEventCallback;

  constructor(initialData?: ScormData, onChange?: ScormEventCallback) {
    this.onChange = onChange;
    this.data = {
      "cmi.core.student_id": "student-001",
      "cmi.core.student_name": "Test Student",
      "cmi.core.lesson_location": "",
      "cmi.core.lesson_status": "not attempted",
      "cmi.core.credit": "credit",
      "cmi.core.entry": "ab-initio",
      "cmi.core.score.raw": "",
      "cmi.core.score.min": "0",
      "cmi.core.score.max": "100",
      "cmi.core.total_time": "0000:00:00.00",
      "cmi.core.session_time": "",
      "cmi.core.exit": "",
      "cmi.suspend_data": "",
      "cmi.launch_data": "",
      "cmi.comments": "",
      "cmi.core.lesson_mode": "normal",
      ...initialData,
    };
  }

  LMSInitialize(_param: string): string {
    if (this.initialized) {
      this.lastError = "101";
      return "false";
    }
    this.initialized = true;
    this.finished = false;
    this.lastError = "0";
    console.log("[SCORM 1.2] LMSInitialize");
    return "true";
  }

  LMSFinish(_param: string): string {
    if (!this.initialized || this.finished) {
      this.lastError = "301";
      return "false";
    }
    this.finished = true;
    this.lastError = "0";
    console.log("[SCORM 1.2] LMSFinish");
    return "true";
  }

  LMSGetValue(element: string): string {
    if (!this.initialized || this.finished) {
      this.lastError = "301";
      return "";
    }
    this.lastError = "0";
    const value = this.data[element] ?? "";
    console.log(`[SCORM 1.2] LMSGetValue("${element}") = "${value}"`);
    return value;
  }

  LMSSetValue(element: string, value: string): string {
    if (!this.initialized || this.finished) {
      this.lastError = "301";
      return "false";
    }
    this.lastError = "0";
    this.data[element] = value;
    console.log(`[SCORM 1.2] LMSSetValue("${element}", "${value}")`);
    this.onChange?.(element, value);
    return "true";
  }

  LMSCommit(_param: string): string {
    if (!this.initialized || this.finished) {
      this.lastError = "301";
      return "false";
    }
    this.lastError = "0";
    console.log("[SCORM 1.2] LMSCommit");
    return "true";
  }

  LMSGetLastError(): string {
    return this.lastError;
  }

  LMSGetErrorString(errorCode: string): string {
    const errors: Record<string, string> = {
      "0": "No Error",
      "101": "General Exception",
      "201": "Invalid Argument Error",
      "202": "Element Cannot Have Children",
      "203": "Element Not An Array - Cannot Have Count",
      "301": "Not Initialized",
      "401": "Not Implemented Error",
      "402": "Invalid Set Value, Element is a Keyword",
      "403": "Element is Read Only",
      "404": "Element is Write Only",
      "405": "Incorrect Data Type",
    };
    return errors[errorCode] || "Unknown Error";
  }

  LMSGetDiagnostic(errorCode: string): string {
    return `Diagnostic for error ${errorCode}`;
  }

  getData(): ScormData {
    return { ...this.data };
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}
