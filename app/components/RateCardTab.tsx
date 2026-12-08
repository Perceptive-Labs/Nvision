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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: Material Groups */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64605A]">
                Material Groups
              </h2>
              <p className="text-xs text-[#8C867D] mt-0.5">
                Select or add a material group
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddGroup((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#9A722A] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#825F21] transition-colors cursor-pointer"
            >
              <span>+ Group</span>
            </button>
          </div>

          {showAddGroup && (
            <form
              onSubmit={handleAddGroup}
              className="mb-4 p-3 rounded-lg bg-[#FAF8F5] border border-[#E7E2D8] space-y-2.5"
            >
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  Group Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Platinum, Silver"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full rounded-md border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  placeholder="Brief note"
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  className="w-full rounded-md border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#9A722A]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddGroup(false)}
                  className="px-2.5 py-1 text-xs text-[#64605A] hover:text-[#18181B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#18181B] px-3 py-1 text-xs font-medium text-white hover:bg-[#27272A] cursor-pointer"
                >
                  Save Group
                </button>
              </div>
            </form>
          )}

          <div className="space-y-1.5">
            {groups.map((grp) => {
              const isSelected = activeGroup?.id === grp.id;
              return (
                <div
                  key={grp.id}
                  className={`group flex items-center justify-between rounded-lg border px-3 py-2.5 transition-colors ${
                    isSelected
                      ? "bg-[#FDF9F0] border-[#C9A35B] text-[#18181B]"
                      : "bg-white border-transparent hover:bg-[#FAF8F5] text-[#4A4742]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedGroupId(grp.id)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{grp.name}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-[#EFEAE0] text-[#64605A] tabular-nums">
                        {grp.categories.length}
                      </span>
                    </div>
                    <p className="text-xs text-[#8C867D] line-clamp-1 mt-0.5">
                      {grp.description}
                    </p>
                  </button>
                  {groups.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteGroup(grp.id)}
                      title={`Remove ${grp.name}`}
                      className="ml-2 opacity-0 group-hover:opacity-100 text-xs text-[#A1A1AA] hover:text-red-600 transition-opacity cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right Column: Categories & Character:Value Specs */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-5">
        {activeGroup ? (
          <>
            {/* Group Header + Add Category Form */}
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-[#18181B]">
                    {activeGroup.name} Rate Card
                  </h3>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#FDF9F0] border border-[#E6D5B3] text-[#825F21]">
                    {activeGroup.categories.length} Categories
                  </span>
                </div>
                <p className="text-sm text-[#64605A] mt-0.5">
                  {activeGroup.description}
                </p>
              </div>

              <form
                onSubmit={handleAddCategory}
                className="flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  placeholder="New category (e.g. 10KT Gold)"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-52 rounded-lg border border-[#D8D1C5] bg-[#FAF8F5] px-3 py-1.5 text-sm focus:outline-none focus:border-[#9A722A] focus:bg-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#18181B] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  + Add Category
                </button>
              </form>
            </div>

            {/* Category Cards Grid */}
            {activeGroup.categories.length === 0 ? (
              <div className="bg-white border border-dashed border-[#D8D1C5] rounded-xl p-10 text-center">
                <p className="text-sm font-medium text-[#18181B]">
                  No categories in {activeGroup.name} yet
                </p>
                <p className="text-xs text-[#64605A] mt-1">
                  Add a category above (like 18KT Gold or 24KT Gold) to configure its Character : Value specs.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {activeGroup.categories.map((cat) => {
                  const draft = newSpecDrafts[cat.id] ?? {
                    character: "",
                    value: "",
                  };
                  return (
                    <div
                      key={cat.id}
                      className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden shadow-xs flex flex-col"
                    >
                      {/* Category Header */}
                      <div className="px-4 py-3 bg-[#FAF8F5] border-b border-[#E7E2D8] flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) =>
                            handleRenameCategory(cat.id, e.target.value)
                          }
                          aria-label="Category name"
                          className="font-semibold text-sm text-[#18181B] bg-transparent border border-transparent hover:border-[#D8D1C5] focus:border-[#9A722A] focus:bg-white rounded px-1.5 py-0.5 focus:outline-none flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="text-xs text-[#8C867D] hover:text-red-600 px-1.5 py-0.5 rounded cursor-pointer"
                          title="Delete category"
                        >
                          Remove
                        </button>
                      </div>

                      {/* Specs Table (Character : Value) */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8C867D] px-1">
                            <div className="col-span-5">Character</div>
                            <div className="col-span-6">Value</div>
                            <div className="col-span-1"></div>
                          </div>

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
                                className="col-span-5 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-[#18181B] focus:outline-none focus:border-[#9A722A] focus:bg-white"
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
                                className="col-span-6 rounded-md border border-[#E7E2D8] bg-white px-2.5 py-1 text-xs font-mono text-[#18181B] focus:outline-none focus:border-[#9A722A]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteSpec(cat.id, spec.id)
                                }
                                className="col-span-1 text-center text-xs text-[#A1A1AA] hover:text-red-600 cursor-pointer"
                                title="Remove spec"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Add New Character : Value Row */}
                        <div className="pt-2 border-t border-[#F0ECE3] grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Character"
                            value={draft.character}
                            onChange={(e) =>
                              setNewSpecDrafts((prev) => ({
                                ...prev,
                                [cat.id]: { ...draft, character: e.target.value },
                              }))
                            }
                            className="col-span-5 rounded-md border border-dashed border-[#D8D1C5] bg-white px-2.5 py-1 text-xs focus:outline-none focus:border-[#9A722A]"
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
                            className="col-span-5 rounded-md border border-dashed border-[#D8D1C5] bg-white px-2.5 py-1 text-xs font-mono focus:outline-none focus:border-[#9A722A]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSpec(cat.id)}
                            className="col-span-2 rounded-md bg-[#F3EFE6] hover:bg-[#E7DFCE] text-[#18181B] py-1 text-xs font-medium transition-colors cursor-pointer"
                          >
                            + Add
                          </button>
                        </div>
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
  );
}
