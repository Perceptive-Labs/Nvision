"use client";

import React, { useState } from "react";
import { MaterialGroup, RateCategory } from "../types/quotation";

interface RateCardTabProps {
  groups: MaterialGroup[];
  onChange: (groups: MaterialGroup[]) => void;
}

export function RateCardTab({ groups, onChange }: RateCardTabProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    groups[0]?.id ?? ""
  );
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [showAddGroup, setShowAddGroup] = useState(false);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newSpecDrafts, setNewSpecDrafts] = useState<
    Record<string, { character: string; value: string }>
  >({});

  const activeGroup =
    groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    const created: MaterialGroup = {
      id: `grp-${Date.now()}`,
      name: trimmed,
      description:
        newGroupDesc.trim() || `Custom material group for ${trimmed}.`,
      categories: [],
    };
    onChange([...groups, created]);
    setSelectedGroupId(created.id);
    setNewGroupName("");
    setNewGroupDesc("");
    setShowAddGroup(false);
  };

  const handleDeleteGroup = (groupId: string) => {
    const remaining = groups.filter((g) => g.id !== groupId);
    onChange(remaining);
    if (selectedGroupId === groupId) {
      setSelectedGroupId(remaining[0]?.id ?? "");
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup) return;
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    const newCat: RateCategory = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      specs: [
        { id: `spec-${Date.now()}-1`, character: "Rate / Unit", value: "0" },
      ],
    };

    onChange(
      groups.map((g) =>
        g.id === activeGroup.id
          ? { ...g, categories: [...g.categories, newCat] }
          : g
      )
    );
    setNewCategoryName("");
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (!activeGroup) return;
    onChange(
      groups.map((g) =>
        g.id === activeGroup.id
          ? {
              ...g,
              categories: g.categories.filter((c) => c.id !== categoryId),
            }
          : g
      )
    );
  };

  const handleRenameCategory = (categoryId: string, name: string) => {
    if (!activeGroup) return;
    onChange(
      groups.map((g) =>
        g.id === activeGroup.id
          ? {
              ...g,
              categories: g.categories.map((c) =>
                c.id === categoryId ? { ...c, name } : c
              ),
            }
          : g
      )
    );
  };

  const handleUpdateSpec = (
    categoryId: string,
    specId: string,
    field: "character" | "value",
    val: string
  ) => {
    if (!activeGroup) return;
    onChange(
      groups.map((g) =>
        g.id === activeGroup.id
          ? {
              ...g,
              categories: g.categories.map((c) =>
                c.id === categoryId
                  ? {
                      ...c,
                      specs: c.specs.map((s) =>
                        s.id === specId ? { ...s, [field]: val } : s
                      ),
                    }
                  : c
              ),
            }
          : g
      )
    );
  };

  const handleDeleteSpec = (categoryId: string, specId: string) => {
    if (!activeGroup) return;
    onChange(
      groups.map((g) =>
        g.id === activeGroup.id
          ? {
              ...g,
              categories: g.categories.map((c) =>
                c.id === categoryId
                  ? { ...c, specs: c.specs.filter((s) => s.id !== specId) }
                  : c
              ),
            }
          : g
      )
    );
  };

  const handleAddSpec = (categoryId: string) => {
    if (!activeGroup) return;
    const draft = newSpecDrafts[categoryId] ?? { character: "", value: "" };
    const charTrimmed = draft.character.trim();
    const valTrimmed = draft.value.trim();
    if (!charTrimmed && !valTrimmed) return;

    onChange(
      groups.map((g) =>
        g.id === activeGroup.id
          ? {
              ...g,
              categories: g.categories.map((c) =>
                c.id === categoryId
                  ? {
                      ...c,
                      specs: [
                        ...c.specs,
                        {
                          id: `spec-${Date.now()}`,
                          character: charTrimmed || "Spec",
                          value: valTrimmed || "-",
                        },
                      ],
                    }
                  : c
              ),
            }
          : g
      )
    );

    setNewSpecDrafts((prev) => ({
      ...prev,
      [categoryId]: { character: "", value: "" },
    }));
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Title */}
      <div className="pb-5 border-b border-nv-border flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-nv-ink">
            Material Rate Card
          </h1>
          <p className="text-xs text-nv-ink-3 mt-1">
            Configure purity tiers, diamond qualities, and per-carat/gram tariffs
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddGroup((v) => !v)}
          className="self-start sm:self-auto rounded-sm border border-nv-border-input bg-nv-surface px-3.5 py-2 text-xs font-medium text-nv-ink hover:border-nv-accent transition-colors cursor-pointer"
        >
          {showAddGroup ? "Close" : "+ New Material Group"}
        </button>
      </div>

      {/* Flush Master-Detail Split Sheet */}
      <div className="bg-nv-surface border border-nv-border grid grid-cols-1 lg:grid-cols-12">
        {/* Left Master Rail */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-nv-border bg-nv-surface-alt/40">
          {showAddGroup && (
            <form
              onSubmit={handleAddGroup}
              className="p-4 border-b border-nv-border bg-nv-tint/50 space-y-2.5"
            >
              <input
                type="text"
                required
                placeholder="Group name (e.g. Platinum)"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-nv-accent"
              />
              <input
                type="text"
                placeholder="Brief description (optional)"
                value={newGroupDesc}
                onChange={(e) => setNewGroupDesc(e.target.value)}
                className="w-full rounded-sm border border-nv-border-input bg-nv-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-nv-accent"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddGroup(false)}
                  className="px-2 py-1 text-[11px] text-nv-ink-3 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-sm bg-nv-dark px-3 py-1 text-[11px] font-medium text-nv-dark-ink cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-nv-divider">
            {groups.map((grp) => {
              const isSelected = activeGroup?.id === grp.id;
              return (
                <div
                  key={grp.id}
                  className={`group flex items-start justify-between px-4 py-3.5 transition-colors relative ${
                    isSelected
                      ? "bg-nv-surface text-nv-ink"
                      : "hover:bg-nv-surface-alt text-nv-ink-2"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-nv-accent" />
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedGroupId(grp.id)}
                    className="flex-1 text-left cursor-pointer min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm truncate">
                        {grp.name}
                      </span>
                      <span className="font-mono text-[11px] text-nv-ink-4 tabular-nums">
                        {grp.categories.length}
                      </span>
                    </div>
                    <p className="text-[11px] text-nv-ink-3 line-clamp-1 mt-0.5">
                      {grp.description}
                    </p>
                  </button>
                  {groups.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteGroup(grp.id)}
                      title={`Remove ${grp.name}`}
                      aria-label={`Remove ${grp.name}`}
                      className="ml-2 opacity-0 group-hover:opacity-100 text-nv-ink-muted hover:text-red-600 transition-opacity cursor-pointer"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Detail Matrix */}
        <section className="lg:col-span-9 divide-y divide-nv-border">
          {activeGroup ? (
            <>
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-nv-ink">
                    {activeGroup.name}
                  </h2>
                  <p className="text-xs text-nv-ink-3 mt-0.5">
                    {activeGroup.description}
                  </p>
                </div>

                <form
                  onSubmit={handleAddCategory}
                  className="flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    placeholder="New tier (e.g. 10KT Gold)"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="w-48 rounded-sm border border-nv-border-input bg-nv-surface-alt px-2.5 py-1.5 text-xs focus:outline-none focus:border-nv-accent focus:bg-nv-surface"
                  />
                  <button
                    type="submit"
                    className="rounded-sm bg-nv-accent px-3 py-1.5 text-xs font-semibold text-nv-accent-ink hover:bg-nv-accent-hover transition-colors cursor-pointer"
                  >
                    + Add Tier
                  </button>
                </form>
              </div>

              {activeGroup.categories.length === 0 ? (
                <div className="p-10 text-center text-xs text-nv-ink-3">
                  No categories in {activeGroup.name} yet. Add a tier above to
                  configure its specifications.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-nv-border">
                  {activeGroup.categories.map((cat) => {
                    const draft = newSpecDrafts[cat.id] ?? {
                      character: "",
                      value: "",
                    };
                    return (
                      <div
                        key={cat.id}
                        className="bg-nv-surface p-5 flex flex-col justify-between space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-nv-divider">
                          <input
                            type="text"
                            value={cat.name}
                            onChange={(e) =>
                              handleRenameCategory(cat.id, e.target.value)
                            }
                            aria-label="Category name"
                            className="font-semibold text-sm text-nv-ink bg-transparent border border-transparent hover:border-nv-border-input focus:border-nv-accent focus:bg-nv-surface rounded-sm px-1.5 py-0.5 focus:outline-none flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="text-[11px] text-nv-ink-4 hover:text-red-600 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="space-y-1.5 flex-1">
                          {cat.specs.map((spec) => (
                            <div
                              key={spec.id}
                              className="grid grid-cols-12 gap-2 items-center"
                            >
                              <input
                                type="text"
                                value={spec.character}
                                onChange={(e) =>
                                  handleUpdateSpec(
                                    cat.id,
                                    spec.id,
                                    "character",
                                    e.target.value
                                  )
                                }
                                aria-label="Spec character"
                                className="col-span-5 rounded-sm border border-nv-border bg-nv-surface-alt px-2 py-1 text-xs text-nv-ink-2 focus:outline-none focus:border-nv-accent focus:bg-nv-surface"
                              />
                              <input
                                type="text"
                                value={spec.value}
                                onChange={(e) =>
                                  handleUpdateSpec(
                                    cat.id,
                                    spec.id,
                                    "value",
                                    e.target.value
                                  )
                                }
                                aria-label="Spec value"
                                className="col-span-6 rounded-sm border border-nv-border bg-nv-surface px-2 py-1 text-xs font-mono text-nv-ink focus:outline-none focus:border-nv-accent"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteSpec(cat.id, spec.id)
                                }
                                className="col-span-1 flex justify-center text-nv-ink-muted hover:text-red-600 cursor-pointer"
                                title="Remove spec"
                                aria-label="Remove spec"
                              >
                                <svg
                                  className="w-3 h-3"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                >
                                  <line x1="18" y1="6" x2="6" y2="18" />
                                  <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-nv-divider grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Attribute"
                            value={draft.character}
                            onChange={(e) =>
                              setNewSpecDrafts((prev) => ({
                                ...prev,
                                [cat.id]: { ...draft, character: e.target.value },
                              }))
                            }
                            className="col-span-5 rounded-sm border border-dashed border-nv-border-input bg-nv-surface px-2 py-1 text-xs focus:outline-none focus:border-nv-accent"
                          />
                          <input
                            type="text"
                            placeholder="Value"
                            value={draft.value}
                            onChange={(e) =>
                              setNewSpecDrafts((prev) => ({
                                ...prev,
                                [cat.id]: { ...draft, value: e.target.value },
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddSpec(cat.id);
                              }
                            }}
                            className="col-span-5 rounded-sm border border-dashed border-nv-border-input bg-nv-surface px-2 py-1 text-xs font-mono focus:outline-none focus:border-nv-accent"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSpec(cat.id)}
                            className="col-span-2 rounded-sm bg-nv-surface-warm hover:bg-nv-border-warm text-nv-ink py-1 text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
