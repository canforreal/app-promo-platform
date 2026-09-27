export const TEMPLATE_VALIDATION_CODES = {
  unsupportedSchemaVersion: "unsupported_schema_version",
  invalidTemplateVersion: "invalid_template_version",
  invalidIdentifier: "invalid_identifier",
  invalidMetadata: "invalid_metadata",
  invalidCategory: "invalid_category",
  invalidTags: "invalid_tags",
  duplicateTag: "duplicate_tag",
  invalidAccessTier: "invalid_access_tier",
  invalidCanvas: "invalid_canvas",
  invalidDependency: "invalid_dependency",
  unsupportedDependencyType: "unsupported_dependency_type",
  invalidDependencyVersion: "invalid_dependency_version",
  duplicateDependencyId: "duplicate_dependency_id",
  invalidAssetMediaType: "invalid_asset_media_type",
  invalidInput: "invalid_input",
  unsupportedInputType: "unsupported_input_type",
  duplicateInputId: "duplicate_input_id",
  invalidInputConstraint: "invalid_input_constraint",
  invalidDefaultValue: "invalid_default_value",
  invalidColor: "invalid_color",
  missingCoreThemeToken: "missing_core_theme_token",
  invalidThemeToken: "invalid_theme_token",
  themeTokenCollision: "theme_token_collision",
  unknownThemeToken: "unknown_theme_token",
  invalidValueSource: "invalid_value_source",
  invalidScene: "invalid_scene",
  invalidSceneDuration: "invalid_scene_duration",
  duplicateSceneId: "duplicate_scene_id",
  invalidTransform: "invalid_transform",
  invalidActiveRange: "invalid_active_range",
  activeRangeOutOfScene: "active_range_out_of_scene",
  invalidLayerFoundation: "invalid_layer_foundation",
  invalidOpacity: "invalid_opacity",
  duplicateLayerId: "duplicate_layer_id",
  invalidTextLayer: "invalid_text_layer",
  invalidFontWeight: "invalid_font_weight",
  invalidTextOverflow: "invalid_text_overflow",
  missingMinFontSize: "missing_min_font_size",
  unexpectedMinFontSize: "unexpected_min_font_size",
  invalidTextReveal: "invalid_text_reveal",
  invalidMediaSource: "invalid_media_source",
  invalidImageLayer: "invalid_image_layer",
  invalidImageFit: "invalid_image_fit",
  invalidMask: "invalid_mask",
  invalidVideoLayer: "invalid_video_layer",
  invalidVideoOffset: "invalid_video_offset",
  invalidShapeLayer: "invalid_shape_layer",
  invalidShape: "invalid_shape",
  invalidCornerRadius: "invalid_corner_radius",
  unsupportedTask5LayerType: "unsupported_task_5_layer_type",
  invalidDeviceLayer: "invalid_device_layer",
  invalidDeviceDependency: "invalid_device_dependency",
  invalidDeviceScreenSource: "invalid_device_screen_source",
  invalidCardLayer: "invalid_card_layer",
  invalidShadowPreset: "invalid_shadow_preset",
  invalidEffectLayer: "invalid_effect_layer",
  unsupportedEffectType: "unsupported_effect_type",
  invalidEffectParameter: "invalid_effect_parameter",
  invalidGroupLayer: "invalid_group_layer",
  emptyGroup: "empty_group",
  duplicateGroupChild: "duplicate_group_child",
  groupSelfReference: "group_self_reference",
  unsupportedTask6LayerType: "unsupported_task_6_layer_type",
  unsupportedAnimationProperty: "unsupported_animation_property",
  invalidAnimationTrack: "invalid_animation_track",
  invalidKeyframe: "invalid_keyframe",
  unsortedKeyframes: "unsorted_keyframes",
  duplicateKeyframeTime: "duplicate_keyframe_time",
  duplicateAnimationProperty: "duplicate_animation_property",
  keyframeOutOfScene: "keyframe_out_of_scene",
  keyframeOutOfActiveRange: "keyframe_out_of_active_range",
  animationLimitExceeded: "animation_limit_exceeded",
  textRevealOutOfScene: "text_reveal_out_of_scene",
  invalidTransition: "invalid_transition",
  unsupportedTransitionType: "unsupported_transition_type",
  duplicateTransitionPair: "duplicate_transition_pair",
  transitionDurationInvalid: "transition_duration_invalid",
  totalDurationInvalid: "total_duration_invalid",
  invalidAspectVariant: "invalid_aspect_variant",
  duplicateAspectVariant: "duplicate_aspect_variant",
  invalidAspectOverride: "invalid_aspect_override",
  invalidDurationVariant: "invalid_duration_variant",
  duplicateDurationVariant: "duplicate_duration_variant",
  incompleteDurationMap: "incomplete_duration_map",
  unknownDurationScene: "unknown_duration_scene",
  invalidAudioTrack: "invalid_audio_track",
  duplicateAudioTrack: "duplicate_audio_track",
  audioTimeOutOfRange: "audio_time_out_of_range",
  audioFadeOutOfRange: "audio_fade_out_of_range",
  templateTooLarge: "template_too_large",
  totalLayerLimitExceeded: "total_layer_limit_exceeded",
  duplicateGlobalLayerId: "duplicate_global_layer_id",
  missingInputReference: "missing_input_reference",
  incompatibleInputType: "incompatible_input_type",
  missingDependencyReference: "missing_dependency_reference",
  incompatibleDependencyType: "incompatible_dependency_type",
  incompatibleAssetMediaType: "incompatible_asset_media_type",
  missingThemeToken: "missing_theme_token",
  groupChildNotFound: "group_child_not_found",
  groupCrossSceneChild: "group_cross_scene_child",
  groupMultipleParents: "group_multiple_parents",
  groupCycle: "group_cycle",
  transitionSceneNotFound: "transition_scene_not_found",
  transitionNotAdjacent: "transition_not_adjacent",
  aspectLayerNotFound: "aspect_layer_not_found",
  aspectOverrideIncompatibleLayer: "aspect_override_incompatible_layer",
  durationVariantMissingScene: "duration_variant_missing_scene",
  durationVariantUnknownScene: "duration_variant_unknown_scene",
  durationVariantTimingInvalid: "duration_variant_timing_invalid",
  audioSourceIncompatible: "audio_source_incompatible",
  audioTimingInvalid: "audio_timing_invalid",
  templateDurationExceeded: "template_duration_exceeded",
  unknownField: "unknown_field",
  invalidRootFoundation: "invalid_root_foundation",
} as const;

export type TemplateValidationCode =
  (typeof TEMPLATE_VALIDATION_CODES)[keyof typeof TEMPLATE_VALIDATION_CODES];

export const VALIDATION_SEVERITIES = ["error", "warning"] as const;

export type ValidationSeverity = (typeof VALIDATION_SEVERITIES)[number];

export interface TemplateValidationIssue {
  readonly code: TemplateValidationCode;
  readonly path: readonly (string | number)[];
  readonly message: string;
  readonly severity: ValidationSeverity;
}

export type TemplateValidationResult<T> =
  | {
      readonly valid: true;
      readonly data: T;
      readonly errors: readonly [];
      readonly warnings: readonly TemplateValidationIssue[];
    }
  | {
      readonly valid: false;
      readonly errors: readonly TemplateValidationIssue[];
      readonly warnings: readonly TemplateValidationIssue[];
    };
