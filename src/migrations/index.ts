import * as migration_20260820_211303_initial_schema from './20260820_211303_initial_schema';
import * as migration_20260910_004105_icaia_2027_content from './20260910_004105_icaia_2027_content';
import * as migration_20260910_145907_icaia_2027_provisional_date from './20260910_145907_icaia_2027_provisional_date';
import * as migration_20260910_171823_peer_review_workflow from './20260910_171823_peer_review_workflow';
import * as migration_20260911_141111_revision_camera_ready_workflow from './20260911_141111_revision_camera_ready_workflow';
import * as migration_20260912_115433_registration_payment_invitations from './20260912_115433_registration_payment_invitations';
import * as migration_20260913_194745_email_outbox from './20260913_194745_email_outbox';
import * as migration_20260914_101006_email_outbox_token_marker from './20260914_101006_email_outbox_token_marker';
import * as migration_20261213_220552_icaia_2027_contact from './20261213_220552_icaia_2027_contact';
import * as migration_20261213_225524_icaia_2027_official_links_and_content from './20261213_225524_icaia_2027_official_links_and_content';
import * as migration_20261214_154459_submission_track_contribution_type from './20261214_154459_submission_track_contribution_type';
import * as migration_20261214_155516_two_stage_submission from './20261214_155516_two_stage_submission';
import * as migration_20261214_155933_submission_authors from './20261214_155933_submission_authors';
import * as migration_20261214_160700_submission_declarations from './20261214_160700_submission_declarations';
import * as migration_20261215_134000_import_icaia_2027_content from './20261215_134000_import_icaia_2027_content';
import * as migration_20261215_150000_icaia_2027_on_site_intake from './20261215_150000_icaia_2027_on_site_intake';
import * as migration_20261215_160000_rename_site_to_icaia from './20261215_160000_rename_site_to_icaia';
import * as migration_20261215_170000_icaia_2027_payment_proofs from './20261215_170000_icaia_2027_payment_proofs';
import * as migration_20261223_100000_icaia_2027_description_and_logos from './20261223_100000_icaia_2027_description_and_logos';
import * as migration_20261223_110000_icaia_2027_repair_partner_logos from './20261223_110000_icaia_2027_repair_partner_logos';

export const migrations = [
  {
    up: migration_20260820_211303_initial_schema.up,
    down: migration_20260820_211303_initial_schema.down,
    name: '20260820_211303_initial_schema',
  },
  {
    up: migration_20260910_004105_icaia_2027_content.up,
    down: migration_20260910_004105_icaia_2027_content.down,
    name: '20260910_004105_icaia_2027_content',
  },
  {
    up: migration_20260910_145907_icaia_2027_provisional_date.up,
    down: migration_20260910_145907_icaia_2027_provisional_date.down,
    name: '20260910_145907_icaia_2027_provisional_date',
  },
  {
    up: migration_20260910_171823_peer_review_workflow.up,
    down: migration_20260910_171823_peer_review_workflow.down,
    name: '20260910_171823_peer_review_workflow',
  },
  {
    up: migration_20260911_141111_revision_camera_ready_workflow.up,
    down: migration_20260911_141111_revision_camera_ready_workflow.down,
    name: '20260911_141111_revision_camera_ready_workflow',
  },
  {
    up: migration_20260912_115433_registration_payment_invitations.up,
    down: migration_20260912_115433_registration_payment_invitations.down,
    name: '20260912_115433_registration_payment_invitations',
  },
  {
    up: migration_20260913_194745_email_outbox.up,
    down: migration_20260913_194745_email_outbox.down,
    name: '20260913_194745_email_outbox',
  },
  {
    up: migration_20260914_101006_email_outbox_token_marker.up,
    down: migration_20260914_101006_email_outbox_token_marker.down,
    name: '20260914_101006_email_outbox_token_marker',
  },
  {
    up: migration_20261213_220552_icaia_2027_contact.up,
    down: migration_20261213_220552_icaia_2027_contact.down,
    name: '20261213_220552_icaia_2027_contact',
  },
  {
    up: migration_20261213_225524_icaia_2027_official_links_and_content.up,
    down: migration_20261213_225524_icaia_2027_official_links_and_content.down,
    name: '20261213_225524_icaia_2027_official_links_and_content',
  },
  {
    up: migration_20261214_154459_submission_track_contribution_type.up,
    down: migration_20261214_154459_submission_track_contribution_type.down,
    name: '20261214_154459_submission_track_contribution_type',
  },
  {
    up: migration_20261214_155516_two_stage_submission.up,
    down: migration_20261214_155516_two_stage_submission.down,
    name: '20261214_155516_two_stage_submission',
  },
  {
    up: migration_20261214_155933_submission_authors.up,
    down: migration_20261214_155933_submission_authors.down,
    name: '20261214_155933_submission_authors',
  },
  {
    up: migration_20261214_160700_submission_declarations.up,
    down: migration_20261214_160700_submission_declarations.down,
    name: '20261214_160700_submission_declarations',
  },
  {
    up: migration_20261215_134000_import_icaia_2027_content.up,
    down: migration_20261215_134000_import_icaia_2027_content.down,
    name: '20261215_134000_import_icaia_2027_content',
  },
  {
    up: migration_20261215_150000_icaia_2027_on_site_intake.up,
    down: migration_20261215_150000_icaia_2027_on_site_intake.down,
    name: '20261215_150000_icaia_2027_on_site_intake',
  },
  {
    up: migration_20261215_160000_rename_site_to_icaia.up,
    down: migration_20261215_160000_rename_site_to_icaia.down,
    name: '20261215_160000_rename_site_to_icaia',
  },
  {
    up: migration_20261215_170000_icaia_2027_payment_proofs.up,
    down: migration_20261215_170000_icaia_2027_payment_proofs.down,
    name: '20261215_170000_icaia_2027_payment_proofs',
  },
  {
    up: migration_20261223_100000_icaia_2027_description_and_logos.up,
    down: migration_20261223_100000_icaia_2027_description_and_logos.down,
    name: '20261223_100000_icaia_2027_description_and_logos',
  },
  {
    up: migration_20261223_110000_icaia_2027_repair_partner_logos.up,
    down: migration_20261223_110000_icaia_2027_repair_partner_logos.down,
    name: '20261223_110000_icaia_2027_repair_partner_logos',
  },
];
