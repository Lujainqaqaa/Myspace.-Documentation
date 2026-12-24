const fs = require('node:fs');
const path = require('node:path');
const schema = require('../docs/database/database-data.js');
const web = path.join(__dirname, 'MySpace.Web');
const pascal = name => name.split('_').map(word => word[0].toUpperCase() + word.slice(1)).join('');
const singular = {
  users:'User', user_settings:'UserSettings', assets:'Asset', professional_profiles:'ProfessionalProfile',
  portfolio_items:'PortfolioItem', services:'Service', service_formats:'ServiceFormat', rooms:'Room',
  saved_designs:'SavedDesign', expenses:'Expense', furniture_products:'FurnitureProduct', service_requests:'ServiceRequest',
  appointments:'Appointment', projects:'Project', quotes:'Quote', milestones:'Milestone', project_notes:'ProjectNote',
  design_versions:'DesignVersion', reviews:'Review', plans:'Plan', subscriptions:'Subscription',
  subscription_invoices:'SubscriptionInvoice', project_receipts:'ProjectReceipt', stripe_project_payments:'StripeProjectPayment',
  reuse_listings:'ReuseListing', reuse_requests:'ReuseRequest', conversations:'Conversation', messages:'Message',
  notifications:'Notification', notification_reads:'NotificationRead', support_tickets:'SupportTicket',
  site_content:'SiteContent', newsletter_subscriptions:'NewsletterSubscription'
};
const binaryCollation = 'Latin1_General_100_BIN2';
const clr = {bigint:'long',integer:'int',smallint:'short',boolean:'bool',text:'string',jsonb:'string','char(3)':'string',timestamptz:'DateTimeOffset',date:'DateOnly','numeric(6,2)':'decimal'};
const sql = {bigint:'bigint',integer:'int',smallint:'smallint',boolean:'bit',jsonb:'nvarchar(max)','char(3)':'varchar(3)',timestamptz:'datetimeoffset',date:'date','numeric(6,2)':'decimal(6,2)'};
const quoted = JSON.stringify;
const expr = (columns) => columns.length === 1 ? 'x => x.' + pascal(columns[0]) : 'x => new { '+columns.map(c=>'x.'+pascal(c)).join(', ')+' }';
function check(text) {
 const special = {
  "email = lower(email)": "[email] COLLATE " + binaryCollation + " = LOWER([email]) COLLATE " + binaryCollation,
  "(status = 'completed') = (completed_at IS NOT NULL)": "([status] = N'completed' AND [completed_at] IS NOT NULL) OR ([status] <> N'completed' AND [completed_at] IS NULL)",
  "manufacturing_at IS NULL OR (for_fabrication AND review_status = 'approved')": "[manufacturing_at] IS NULL OR ([for_fabrication] = 1 AND [review_status] = N'approved')",
  "charge_currency ~ '^[A-Z]{3}$'": "DATALENGTH([charge_currency]) = 3 AND [charge_currency] COLLATE " + binaryCollation + " LIKE '[A-Z][A-Z][A-Z]'",
  "NULLIF(btrim(body), '') IS NOT NULL OR attachment_asset_id IS NOT NULL": "NULLIF(TRIM([body]), N'') IS NOT NULL OR [attachment_asset_id] IS NOT NULL",
  "(recipient_id IS NULL) <> (recipient_role IS NULL)": "([recipient_id] IS NULL AND [recipient_role] IS NOT NULL) OR ([recipient_id] IS NOT NULL AND [recipient_role] IS NULL)"
 };
 return special[text] ?? text.replace(/'[^']*'|[a-z][a-z_]+/g, token=>token.startsWith("'")?'N'+token:'['+token+']');
}
function defaultValue(value) {
 if (value === 'CURRENT_TIMESTAMP') return 'TODATETIMEOFFSET(SYSUTCDATETIME(), 0)';
 if (value === 'TRUE' || value === 'FALSE') return value === 'TRUE' ? '1' : '0';
 return value.startsWith("'") ? 'N'+value.replace(/::jsonb$/, '') : value;
}
const models = ['// Generated from docs/database/database-data.js by generate-model.cjs.', 'namespace MySpace.Web.Models;', ''];
const context = ['// Generated from docs/database/database-data.js by generate-model.cjs.', 'using Microsoft.EntityFrameworkCore;', 'using MySpace.Web.Models;', '', 'namespace MySpace.Web.Data;', '', 'public sealed class MySpaceDbContext(DbContextOptions<MySpaceDbContext> options) : DbContext(options)', '{'];
for (const table of schema.tables) context.push('    public DbSet<'+singular[table.name]+'> '+pascal(table.name)+' => Set<'+singular[table.name]+'>();');
context.push('', '    protected override void OnModelCreating(ModelBuilder modelBuilder)', '    {', '        WorkspaceRecordModel.Configure(modelBuilder);', '');
for (const table of schema.tables) {
 const type = singular[table.name];
 if (!type) throw Error('Missing entity name '+table.name);
 models.push('public sealed class '+type, '{');
 const indexed = new Set([...table.columns.filter(c=>c.uq).map(c=>c.name),...(table.unique??[]).flat(),...schema.indexes.filter(i=>i.table===table.name).flatMap(i=>i.columns)]);
 const checks = [];
 const statements = [];
 for (const c of table.columns) {
  const kind = clr[c.type];
  if (!kind) throw Error('Unsupported type '+c.type);
  const member = pascal(c.name);
  models.push('    public '+kind+(c.null?'?':'')+' '+member+' { get; set; }'+(kind==='string'&&!c.null?' = null!;':''));
  const length = c.enum ? Math.max(...c.enum.map(v=>v.length)) : indexed.has(c.name)?(c.name==='email'?320:450):null;
  const typeSql = sql[c.type]??(length?'nvarchar('+length+')':'nvarchar(max)');
  let property = 'e.Property(x => x.'+member+').HasColumnName('+quoted(c.name)+').HasColumnType('+quoted(typeSql)+')';
  if (c.pk&&c.name==='id') property += '.UseIdentityColumn()';
  if (c.enum) property += '.UseCollation('+quoted(binaryCollation)+')';
  if (c.type === 'boolean' && c.default !== undefined) property += '.HasDefaultValue(' + c.default.toLowerCase() + ')';
  else if (c.default !== undefined) property += '.HasDefaultValueSql('+quoted(defaultValue(c.default))+')';
  if (c.check) checks.push([c.name,check(c.check)]);
  if (c.enum) checks.push([c.name+'_enum','['+c.name+'] IN ('+c.enum.map(v=>"N'"+v.replaceAll("'","''")+"'").join(', ')+')']);
  if (c.type==='jsonb') checks.push([c.name+'_json','ISJSON(['+c.name+']) = 1']);
  statements.push(property+';');
 }
 models.push('}', '');
 for (const [i, c] of (table.checks??[]).entries()) checks.push(['rule_'+(i+1),check(c)]);
 const prefix='            ';
 context.push('        modelBuilder.Entity<'+type+'>(e =>','        {');
 if(checks.length){
  context.push(prefix+'e.ToTable('+quoted(table.name)+', table =>',prefix+'{');
  for(const [name,sqlText] of checks)context.push(prefix+'    table.HasCheckConstraint('+quoted('CK_'+table.name+'_'+name)+', '+quoted(sqlText)+');');
  context.push(prefix+'});');
 }else context.push(prefix+'e.ToTable('+quoted(table.name)+');');
 context.push(prefix+'e.HasKey('+expr(table.columns.filter(c=>c.pk).map(c=>c.name))+');',...statements.map(s=>prefix+s));
 const indexes = new Map();
 for(const i of schema.indexes.filter(i=>i.table===table.name))indexes.set(i.columns.join(','),[i.columns,false]);
 for(const u of [...(table.unique??[]),...table.columns.filter(c=>c.uq).map(c=>[c.name])])indexes.set(u.join(','),[u,true]);
 for(const [columns,unique] of indexes.values()){
  context.push(prefix+'e.HasIndex('+expr(columns)+')'+(unique?'.IsUnique()':'')+';');
 }
 for(const r of schema.relationships.filter(r=>r.from===table.name)){
  const fk=table.columns.find(c=>c.name===r.column);
  const relationship = fk.uq
   ? 'WithOne().HasForeignKey<'+type+'>'
   : 'WithMany().HasForeignKey';
  context.push(prefix+'e.HasOne<'+singular[r.to]+'>().'+relationship+'('+expr([r.column])+').OnDelete(DeleteBehavior.NoAction);');
 }
 context.push('        });','');
}
context.push('    }','}','');
fs.writeFileSync(path.join(web,'Models','DatabaseEntities.cs'),models.join('\n'));
fs.writeFileSync(path.join(web,'Data','MySpaceDbContext.cs'),context.join('\n'));



