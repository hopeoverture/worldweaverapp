import { describe, it, expect } from "vitest";
import { templateToZod } from "@/lib/templates/schema";

describe("templateToZod", () => {
  it("validates required and optional fields", () => {
    const schema = templateToZod([
      { id: "name", label: "Name", type: "shortText", required: true },
      { id: "age", label: "Age", type: "number" },
      { id: "tags", label: "Tags", type: "multiSelect" },
    ]);
    const ok = schema.safeParse({ name: "Aerin", age: "29", tags: ["ranger"] });
    expect(ok.success).toBe(true);

    const bad = schema.safeParse({ age: 20 });
    expect(bad.success).toBe(false);
  });

  it("enforces singleSelect options when present", () => {
    const schema = templateToZod([
      { id: "class", label: "Class", type: "singleSelect", options: ["mage","rogue"] },
    ]);
    expect(schema.safeParse({ class: "mage" }).success).toBe(true);
    expect(schema.safeParse({ class: "warrior" }).success).toBe(false);
  });

  it("handles number fields with coercion", () => {
    const schema = templateToZod([
      { id: "level", label: "Level", type: "number", required: true },
    ]);
    expect(schema.safeParse({ level: "10" }).success).toBe(true);
    expect(schema.safeParse({ level: 10 }).success).toBe(true);
    expect(schema.safeParse({ level: "not a number" }).success).toBe(false);
  });

  it("validates reference fields as UUIDs", () => {
    const schema = templateToZod([
      { id: "mentor", label: "Mentor", type: "reference", entityType: "character" },
    ]);
    expect(schema.safeParse({ mentor: "12345678-1234-1234-1234-123456789012" }).success).toBe(true);
    expect(schema.safeParse({ mentor: "not-a-uuid" }).success).toBe(false);
  });

  it("handles empty field arrays", () => {
    const schema = templateToZod([]);
    expect(schema.safeParse({}).success).toBe(true);
    expect(schema.safeParse({ extraField: "value" }).success).toBe(true);
  });
});