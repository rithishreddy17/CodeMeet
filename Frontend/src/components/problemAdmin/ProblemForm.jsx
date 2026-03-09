const ProblemForm = ({
  showForm,
  setShowForm,
  editingProblem,
  form,
  handleChange,
  handleExampleChange,
  addExample,
  removeExample,
  handleSubmit
}) => {
  if (!showForm) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6 md:p-8">
          <div className="mb-6 pb-5 border-b border-gray-700">
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-3">
              {editingProblem ? 'Edit Mode' : 'New Problem'}
            </p>
            <h2 className="text-2xl font-bold text-white">
              {editingProblem ? 'Edit Problem' : 'Create New Problem'}
            </h2>
            <p className="text-sm text-gray-400 mt-2">
              {editingProblem
                ? 'Update details, examples, and constraints for this question.'
                : 'Add a complete coding problem with examples for your interview library.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5 space-y-5">
              <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                required
              />

              <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={6}
                className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Difficulty</label>
                <select
                  name="difficulty"
                  value={form.difficulty}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Tags (comma separated)</label>
                <input
                  type="text"
                  name="tags"
                  value={form.tags}
                  onChange={handleChange}
                  placeholder="array, two-pointer, sorting"
                  className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5">
              <label className="block text-sm font-medium text-slate-300 mb-2">Constraints (optional)</label>
              <textarea
                name="constraints"
                value={form.constraints}
                onChange={handleChange}
                rows={2}
                placeholder="2 <= nums.length <= 10^4"
                className="w-full px-4 py-3 bg-gray-900/70 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="bg-gray-900/40 border border-gray-700 rounded-xl p-5">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300">Examples</label>
                  <p className="text-xs text-gray-400 mt-1">Provide sample inputs and outputs to clarify expected behavior.</p>
                </div>
                <button
                  type="button"
                  onClick={addExample}
                  className="text-slate-300 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg border border-gray-600 hover:border-gray-500"
                >
                  + Add Example
                </button>
              </div>

              {form.examples.map((ex, idx) => (
                <div key={idx} className="bg-gray-900/70 border border-gray-700 rounded-lg p-5 mb-4">
                  <div className="flex justify-between mb-4">
                    <h4 className="text-sm font-medium text-slate-400">Example {idx + 1}</h4>
                    {form.examples.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExample(idx)}
                        className="text-red-400 hover:text-red-300 text-sm px-2 py-1 rounded-md hover:bg-red-500/10"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Input</label>
                      <textarea
                        value={ex.input}
                        onChange={(e) => handleExampleChange(idx, 'input', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                      <textarea
                        value={ex.output}
                        onChange={(e) => handleExampleChange(idx, 'output', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-xs text-slate-400 mb-1.5">Explanation (optional)</label>
                    <textarea
                      value={ex.explanation}
                      onChange={(e) => handleExampleChange(idx, 'explanation', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-gray-800/70 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="submit"
                className="flex-1 py-3 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-lg transition-all shadow-lg shadow-purple-900/30"
              >
                {editingProblem ? 'Update Problem' : 'Create Problem'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProblemForm;
