import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;
const base = { timestamps: true, minimize: false };

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  displayName: { type: String, trim: true, maxlength: 80 }
}, base);

const investigationSchema = new Schema({
  moduleType: { type: String, enum: ['product'], default: 'product', required: true },
  inputType: { type: String, enum: ['link', 'details', 'code'], required: true },
  input: {
    primary: { type: String, required: true, maxlength: 2000 },
    brand: String, seller: String, listedPrice: String, region: String, notes: { type: String, maxlength: 2000 },
    attachmentNames: [String]
  },
  owner: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  status: { type: String, enum: ['queued', 'running', 'partial', 'complete', 'failed'], default: 'queued', index: true },
  progress: { type: Number, default: 0, min: 0, max: 7 },
  currentStage: { type: String, default: 'queued' },
  steps: { type: [Schema.Types.Mixed], default: [] },
  errorMessage: String,
  startedAt: Date, completedAt: Date, lastCheckedAt: Date,
  entity: { type: Schema.Types.ObjectId, ref: 'Entity', default: null }
}, base);
investigationSchema.index({ owner: 1, createdAt: -1 });

const entitySchema = new Schema({
  type: { type: String, enum: ['product'], required: true },
  name: { type: String, required: true },
  brand: String,
  identifiers: [String],
  matchStatus: { type: String, enum: ['matched', 'ambiguous', 'unresolved'], default: 'unresolved' }
}, base);

const sourceSchema = new Schema({
  investigation: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true, index: true },
  url: { type: String, required: true },
  canonicalUrl: { type: String, required: true },
  title: String, publisher: String, snippet: String, excerpt: String,
  sourceType: { type: String, default: 'web' },
  provider: String, publishedAt: Date, retrievedAt: { type: Date, default: Date.now },
  contentHash: String, sourceTier: { type: String, default: 'unassessed' },
  fetchStatus: { type: String, enum: ['not_attempted', 'fetched', 'blocked', 'failed'], default: 'not_attempted' }
}, base);
sourceSchema.index({ investigation: 1, canonicalUrl: 1 }, { unique: true });

const claimSchema = new Schema({
  investigation: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true, index: true },
  text: { type: String, required: true }, dimension: String, origin: { type: String, default: 'user_input' }
}, base);

const assessmentSchema = new Schema({
  investigation: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true, index: true },
  claim: { type: Schema.Types.ObjectId, ref: 'Claim' },
  source: { type: Schema.Types.ObjectId, ref: 'Source', required: true },
  stance: { type: String, enum: ['supports', 'contradicts', 'partial', 'context', 'unrelated', 'insufficient'], default: 'insufficient' },
  reasoning: String, excerpt: String, validated: { type: Boolean, default: false }
}, base);

const reportSchema = new Schema({
  investigation: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true, index: true },
  version: { type: Number, default: 1 }, summary: String,
  findings: { type: [Schema.Types.Mixed], default: [] }, unknowns: { type: [String], default: [] },
  limitations: { type: [String], default: [] }, sourceIds: [{ type: Schema.Types.ObjectId, ref: 'Source' }],
  generatedAt: { type: Date, default: Date.now }
}, base);
reportSchema.index({ investigation: 1, version: -1 });

const jobRunSchema = new Schema({
  investigation: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true, index: true },
  stage: String, status: { type: String, enum: ['queued', 'running', 'complete', 'failed'], default: 'queued' },
  attempts: { type: Number, default: 0 }, error: String, startedAt: Date, completedAt: Date
}, base);

const listingSnapshotSchema = new Schema({ investigation: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true }, url: String, title: String, description: String, capturedAt: Date, extractedClaims: [String] }, base);
const reviewAnalysisSchema = new Schema({ investigation: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true }, platform: String, sampleSize: Number, themes: [String], limitations: [String] }, base);

export const User = models.User || model('User', userSchema);
export const Investigation = models.Investigation || model('Investigation', investigationSchema);
export const Entity = models.Entity || model('Entity', entitySchema);
export const Source = models.Source || model('Source', sourceSchema);
export const Claim = models.Claim || model('Claim', claimSchema);
export const EvidenceAssessment = models.EvidenceAssessment || model('EvidenceAssessment', assessmentSchema);
export const Report = models.Report || model('Report', reportSchema);
export const JobRun = models.JobRun || model('JobRun', jobRunSchema);
export const ListingSnapshot = models.ListingSnapshot || model('ListingSnapshot', listingSnapshotSchema);
export const ReviewAnalysis = models.ReviewAnalysis || model('ReviewAnalysis', reviewAnalysisSchema);
