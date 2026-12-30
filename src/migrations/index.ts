import * as migration_20261006_232404_initial from './20261006_232404_initial';
import * as migration_20261007_002532_blob_object_key from './20261007_002532_blob_object_key';
import * as migration_20261026_110459_department_original_images from './20261026_110459_department_original_images';
import * as migration_20261026_111313_department_merge_pages from './20261026_111313_department_merge_pages';
import * as migration_20261026_120323_reviews from './20261026_120323_reviews';
import * as migration_20261026_121607_department_office_street from './20261026_121607_department_office_street';
import * as migration_20261026_125247_condition_categories from './20261026_125247_condition_categories';
import * as migration_20261026_222539_department_fax from './20261026_222539_department_fax';
import * as migration_20261101_224759_review_date_optional from './20261101_224759_review_date_optional';
import * as migration_20261101_230407_department_gallery_banners from './20261101_230407_department_gallery_banners';
import * as migration_20261103_020145_department_photo_optional from './20261103_020145_department_photo_optional';
import * as migration_20261103_024101_fp_results_team_treatment_images from './20261103_024101_fp_results_team_treatment_images';
import * as migration_20261104_133706_fp_results_single_photos from './20261104_133706_fp_results_single_photos';
import * as migration_20261104_140500_fp_providers_heading from './20261104_140500_fp_providers_heading';
import * as migration_20261109_224344_fp_surgical_photos from './20261109_224344_fp_surgical_photos';
import * as migration_20261111_003022_user_roles from './20261111_003022_user_roles';
import * as migration_20261111_004206_version_history_and_fields from './20261111_004206_version_history_and_fields';
import * as migration_20261111_200000_kazi_portrait from './20261111_200000_kazi_portrait';
import * as migration_20261111_233948_staff from './20261111_233948_staff';
import * as migration_20261112_090000_remove_sunnyvale_brentwood from './20261112_090000_remove_sunnyvale_brentwood';
import * as migration_20261112_120000_office_photos from './20261112_120000_office_photos';
import * as migration_20261112_150000_mountain_view_and_former_providers from './20261112_150000_mountain_view_and_former_providers';
import * as migration_20261112_160000_sh_health_providers from './20261112_160000_sh_health_providers';
import * as migration_20261112_170000_staff_members from './20261112_170000_staff_members';
import * as migration_20261112_180000_wellness_office from './20261112_180000_wellness_office';
import * as migration_20261202_233906_program_photos from './20261202_233906_program_photos';
import * as migration_20261203_120000_department_photos from './20261203_120000_department_photos';
import * as migration_20261203_160000_department_overviews from './20261203_160000_department_overviews';
import * as migration_20261218_120000_provider_directory from './20261218_120000_provider_directory';
import * as migration_20261218_140000_surgery_count from './20261218_140000_surgery_count';
import * as migration_20261221_120000_facial_plastics_feedback from './20261221_120000_facial_plastics_feedback';
import * as migration_20261223_120000_union_photo_division from './20261223_120000_union_photo_division';
import * as migration_20261223_140000_calst_photo from './20261223_140000_calst_photo';
import * as migration_20261223_160000_provider_headshots from './20261223_160000_provider_headshots';
import * as migration_20261223_180000_kardassakis_headshot from './20261223_180000_kardassakis_headshot';
import * as migration_20261223_200000_dept_logos from './20261223_200000_dept_logos';
import * as migration_20261223_220000_team_headshots from './20261223_220000_team_headshots';
import * as migration_20261223_230000_one_phone_and_review_fixes from './20261223_230000_one_phone_and_review_fixes';
import * as migration_20261223_233000_staff_titles from './20261223_233000_staff_titles';
import * as migration_20261223_235000_sh_health_comparison from './20261223_235000_sh_health_comparison';
import * as migration_20261228_120000_framed_provider_photos from './20261228_120000_framed_provider_photos';
import * as migration_20261228_140000_provider_photos_match_jacob from './20261228_140000_provider_photos_match_jacob';
import * as migration_20261228_160000_angela_chang_photo from './20261228_160000_angela_chang_photo';
import * as migration_20261230_120000_michelle_joseph_photo from './20261230_120000_michelle_joseph_photo';
import * as migration_20261230_180000_audiology_corrections from './20261230_180000_audiology_corrections';
import * as migration_20261231_120000_anita_michelle_photos from './20261231_120000_anita_michelle_photos';

export const migrations = [
  {
    up: migration_20261006_232404_initial.up,
    down: migration_20261006_232404_initial.down,
    name: '20261006_232404_initial',
  },
  {
    up: migration_20261007_002532_blob_object_key.up,
    down: migration_20261007_002532_blob_object_key.down,
    name: '20261007_002532_blob_object_key',
  },
  {
    up: migration_20261026_110459_department_original_images.up,
    down: migration_20261026_110459_department_original_images.down,
    name: '20261026_110459_department_original_images',
  },
  {
    up: migration_20261026_111313_department_merge_pages.up,
    down: migration_20261026_111313_department_merge_pages.down,
    name: '20261026_111313_department_merge_pages',
  },
  {
    up: migration_20261026_120323_reviews.up,
    down: migration_20261026_120323_reviews.down,
    name: '20261026_120323_reviews',
  },
  {
    up: migration_20261026_121607_department_office_street.up,
    down: migration_20261026_121607_department_office_street.down,
    name: '20261026_121607_department_office_street',
  },
  {
    up: migration_20261026_125247_condition_categories.up,
    down: migration_20261026_125247_condition_categories.down,
    name: '20261026_125247_condition_categories',
  },
  {
    up: migration_20261026_222539_department_fax.up,
    down: migration_20261026_222539_department_fax.down,
    name: '20261026_222539_department_fax',
  },
  {
    up: migration_20261101_224759_review_date_optional.up,
    down: migration_20261101_224759_review_date_optional.down,
    name: '20261101_224759_review_date_optional',
  },
  {
    up: migration_20261101_230407_department_gallery_banners.up,
    down: migration_20261101_230407_department_gallery_banners.down,
    name: '20261101_230407_department_gallery_banners',
  },
  {
    up: migration_20261103_020145_department_photo_optional.up,
    down: migration_20261103_020145_department_photo_optional.down,
    name: '20261103_020145_department_photo_optional',
  },
  {
    up: migration_20261103_024101_fp_results_team_treatment_images.up,
    down: migration_20261103_024101_fp_results_team_treatment_images.down,
    name: '20261103_024101_fp_results_team_treatment_images',
  },
  {
    up: migration_20261104_133706_fp_results_single_photos.up,
    down: migration_20261104_133706_fp_results_single_photos.down,
    name: '20261104_133706_fp_results_single_photos',
  },
  {
    up: migration_20261104_140500_fp_providers_heading.up,
    down: migration_20261104_140500_fp_providers_heading.down,
    name: '20261104_140500_fp_providers_heading',
  },
  {
    up: migration_20261109_224344_fp_surgical_photos.up,
    down: migration_20261109_224344_fp_surgical_photos.down,
    name: '20261109_224344_fp_surgical_photos',
  },
  {
    up: migration_20261111_003022_user_roles.up,
    down: migration_20261111_003022_user_roles.down,
    name: '20261111_003022_user_roles',
  },
  {
    up: migration_20261111_004206_version_history_and_fields.up,
    down: migration_20261111_004206_version_history_and_fields.down,
    name: '20261111_004206_version_history_and_fields',
  },
  {
    up: migration_20261111_200000_kazi_portrait.up,
    down: migration_20261111_200000_kazi_portrait.down,
    name: '20261111_200000_kazi_portrait',
  },
  {
    up: migration_20261111_233948_staff.up,
    down: migration_20261111_233948_staff.down,
    name: '20261111_233948_staff',
  },
  {
    up: migration_20261112_090000_remove_sunnyvale_brentwood.up,
    down: migration_20261112_090000_remove_sunnyvale_brentwood.down,
    name: '20261112_090000_remove_sunnyvale_brentwood',
  },
  {
    up: migration_20261112_120000_office_photos.up,
    down: migration_20261112_120000_office_photos.down,
    name: '20261112_120000_office_photos',
  },
  {
    up: migration_20261112_150000_mountain_view_and_former_providers.up,
    down: migration_20261112_150000_mountain_view_and_former_providers.down,
    name: '20261112_150000_mountain_view_and_former_providers',
  },
  {
    up: migration_20261112_160000_sh_health_providers.up,
    down: migration_20261112_160000_sh_health_providers.down,
    name: '20261112_160000_sh_health_providers',
  },
  {
    up: migration_20261112_170000_staff_members.up,
    down: migration_20261112_170000_staff_members.down,
    name: '20261112_170000_staff_members',
  },
  {
    up: migration_20261112_180000_wellness_office.up,
    down: migration_20261112_180000_wellness_office.down,
    name: '20261112_180000_wellness_office',
  },
  {
    up: migration_20261202_233906_program_photos.up,
    down: migration_20261202_233906_program_photos.down,
    name: '20261202_233906_program_photos',
  },
  {
    up: migration_20261203_120000_department_photos.up,
    down: migration_20261203_120000_department_photos.down,
    name: '20261203_120000_department_photos',
  },
  {
    up: migration_20261203_160000_department_overviews.up,
    down: migration_20261203_160000_department_overviews.down,
    name: '20261203_160000_department_overviews'
  },
  {
    up: migration_20261218_120000_provider_directory.up,
    down: migration_20261218_120000_provider_directory.down,
    name: '20261218_120000_provider_directory',
  },
  {
    up: migration_20261218_140000_surgery_count.up,
    down: migration_20261218_140000_surgery_count.down,
    name: '20261218_140000_surgery_count',
  },
  {
    up: migration_20261221_120000_facial_plastics_feedback.up,
    down: migration_20261221_120000_facial_plastics_feedback.down,
    name: '20261221_120000_facial_plastics_feedback',
  },
  {
    up: migration_20261223_120000_union_photo_division.up,
    down: migration_20261223_120000_union_photo_division.down,
    name: '20261223_120000_union_photo_division',
  },
  {
    up: migration_20261223_140000_calst_photo.up,
    down: migration_20261223_140000_calst_photo.down,
    name: '20261223_140000_calst_photo',
  },
  {
    up: migration_20261223_160000_provider_headshots.up,
    down: migration_20261223_160000_provider_headshots.down,
    name: '20261223_160000_provider_headshots',
  },
  {
    up: migration_20261223_180000_kardassakis_headshot.up,
    down: migration_20261223_180000_kardassakis_headshot.down,
    name: '20261223_180000_kardassakis_headshot',
  },
  {
    up: migration_20261223_200000_dept_logos.up,
    down: migration_20261223_200000_dept_logos.down,
    name: '20261223_200000_dept_logos',
  },
  {
    up: migration_20261223_220000_team_headshots.up,
    down: migration_20261223_220000_team_headshots.down,
    name: '20261223_220000_team_headshots',
  },
  {
    up: migration_20261223_230000_one_phone_and_review_fixes.up,
    down: migration_20261223_230000_one_phone_and_review_fixes.down,
    name: '20261223_230000_one_phone_and_review_fixes',
  },
  {
    up: migration_20261223_233000_staff_titles.up,
    down: migration_20261223_233000_staff_titles.down,
    name: '20261223_233000_staff_titles',
  },
  {
    up: migration_20261223_235000_sh_health_comparison.up,
    down: migration_20261223_235000_sh_health_comparison.down,
    name: '20261223_235000_sh_health_comparison',
  },
  {
    up: migration_20261228_120000_framed_provider_photos.up,
    down: migration_20261228_120000_framed_provider_photos.down,
    name: '20261228_120000_framed_provider_photos',
  },
  {
    up: migration_20261228_140000_provider_photos_match_jacob.up,
    down: migration_20261228_140000_provider_photos_match_jacob.down,
    name: '20261228_140000_provider_photos_match_jacob',
  },
  {
    up: migration_20261228_160000_angela_chang_photo.up,
    down: migration_20261228_160000_angela_chang_photo.down,
    name: '20261228_160000_angela_chang_photo',
  },
  {
    up: migration_20261230_120000_michelle_joseph_photo.up,
    down: migration_20261230_120000_michelle_joseph_photo.down,
    name: '20261230_120000_michelle_joseph_photo',
  },
  {
    up: migration_20261230_180000_audiology_corrections.up,
    down: migration_20261230_180000_audiology_corrections.down,
    name: '20261230_180000_audiology_corrections',
  },
  {
    up: migration_20261231_120000_anita_michelle_photos.up,
    down: migration_20261231_120000_anita_michelle_photos.down,
    name: '20261231_120000_anita_michelle_photos',
  },
];
